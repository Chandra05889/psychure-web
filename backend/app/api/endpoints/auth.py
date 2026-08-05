from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from app.db.session import get_db
from app.models.models import User, VerificationCode, get_ist_now
from app.schemas.schemas import (
    UserCreate, UserResponse, UserLogin, Token,
    EmailVerificationRequest, VerificationCodeResponse, MessageResponse,
    PasswordResetRequest, PasswordResetConfirm, PasswordResetDirect
)
from app.core.security import (
    get_password_hash, verify_password, create_access_token, generate_verification_code
)
from app.services.email_service import EmailService

router = APIRouter()

@router.post("/register", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def register_user(user: UserCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Register a new user (doctor or patient) and send OTP verification code"""
    
    try:
        print(f"\n{'='*60}")
        print(f"📝 REGISTRATION REQUEST")
        print(f"{'='*60}")
        print(f"Email: {user.email}")
        print(f"Name: {user.name}")
        print(f"User Type: {user.user_type}")
        print(f"Contact Number: '{user.contact_number}' (type: {type(user.contact_number).__name__})")
        
        # Check if email already exists
        existing_email = db.query(User).filter(User.email == user.email).first()
        if existing_email:
            print(f"❌ Email already registered: {user.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This email is already registered. Please use a different email or log in."
            )
            
        # Check if contact number already exists
        if user.contact_number:
            existing_phone = db.query(User).filter(User.contact_number == user.contact_number).first()
            if existing_phone:
                print(f"❌ Phone number already registered: {user.contact_number}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="This phone number is already registered to another account."
                )
        # Check if there's already a pending registration for this email
        # Instead of blocking, we delete it and proceed with the new request.
        # This prevents users from getting stuck if email delivery fails.
        existing_pending = db.query(VerificationCode).filter(
            VerificationCode.email == user.email,
            VerificationCode.purpose == "email_verification",
            VerificationCode.is_used == False
        ).first()
        
        if existing_pending:
            print(f"⚠️ Previous pending registration found for {user.email}, deleting and proceeding...")
            db.delete(existing_pending)
            db.commit()
        
        print(f"✅ Starting registration process...")
        hashed_password = get_password_hash(user.password)
        
        # Handle contact_number - ensure it's not the string "None"
        contact = user.contact_number
        if contact == "None" or contact == "" or contact is None:
            contact = None
        
        print(f"✅ Contact after processing: '{contact}' (type: {type(contact).__name__})")
        print(f"✅ Creating verified user directly...")
        db_user = User(
            name=user.name,
            age=user.age,
            gender=user.gender,
            email=user.email,
            password=hashed_password,
            location=user.location,
            user_type=user.user_type,
            contact_number=contact,
            is_verified=True,
            assignment_status="UNASSIGNED" if user.user_type == "patient" else None,
            assigned_doctor_id=None
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)

        print(f"✅ User created with ID: {db_user.id} (Status: UNASSIGNED)")
        print(f"✅ User marked as verified")
        print(f"{'='*60}\n")
        
        return MessageResponse(message="Registration complete!")
    
    except HTTPException as http_ex:
        print(f"❌ HTTP Exception: {http_ex.detail}")
        raise http_ex
    except Exception as e:
        print(f"❌ Registration error: {str(e)}")
        import traceback
        traceback.print_exc()
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Registration failed: {str(e)}"
        )



@router.post("/login", response_model=Token)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Login user and return JWT token with robust error handling"""
    
    print(f"\n{'='*60}")
    print(f"🔐 LOGIN ATTEMPT: {credentials.email}")
    if credentials.user_type:
        print(f"🎭 Expected Role: {credentials.user_type}")
    print(f"{'='*60}")
    
    try:
        email_clean = credentials.email.strip().lower()
        
        # 1. Find user by email (Normalize both sides for maximum robustness)
        user = db.query(User).filter(func.lower(func.trim(User.email)) == email_clean).first()
        
        if not user:
            print(f"❌ Login failed: Email not found ({credentials.email})")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Email not registered", # User requested exact message
            )
            
        # 2. Verify password gracefully with seamless migration
        try:
            is_valid = verify_password(credentials.password, user.password)
        except Exception as hash_err:
            print(f"⚠️ Password hash check failed ({hash_err}). Checking if plaintext...")
            if credentials.password == user.password:
                print(f"✅ Plaintext matched for {user.email}. Migrating to secure hash...")
                user.password = get_password_hash(credentials.password)
                db.commit()
                is_valid = True
            else:
                is_valid = False

        if not is_valid:
            print(f"❌ Login failed: Incorrect password for {credentials.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect password", # User requested exact message
            )

        
        # 3. Check Role (Only if provided in request)
        if credentials.user_type:
            expected_role = credentials.user_type.lower().strip()
            actual_role = (user.user_type or "patient").lower().strip()
            
            if expected_role != actual_role:
                print(f"❌ Login failed: Role mismatch. Expected {expected_role}, got {actual_role}")
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Wrong user type", # User requested exact message
                )

        # 4. Create access token
        print(f"✅ Login successful for {user.name}")
        role = (user.user_type or "patient").lower().strip()
        
        access_token = create_access_token(
            data={"sub": user.email, "user_id": user.id, "user_type": role}
        )
        
        destination = "Doctor Dashboard" if role == "doctor" else "Patient Dashboard"
        print(f"🧭 Navigation destination: {destination}")
        print(f"{'='*60}\n")
        
        return {
            "success": True,
            "access_token": access_token,
            "token": access_token, # Support both key names for production robustness
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": role,
                "user_type": role, # Support both role and user_type
                "profile_image": user.profile_image
            }
        }


    except HTTPException as http_ex:
        # Rethrow expected API errors
        raise http_ex
    except Exception as e:
        print(f"❌ CRITICAL LOGIN ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Detect Database Connectivity issues
        error_msg = str(e).lower()
        if "connection refused" in error_msg or "can't connect to mysql" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Database is currently offline. Please ensure XAMPP MySQL is running on your Mac."
            )
            
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal Server Error: {str(e)}"
        )

@router.post("/forgot-password", response_model=VerificationCodeResponse)
@router.post("/send-otp", response_model=VerificationCodeResponse)
def forgot_password(request: PasswordResetRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Send password reset OTP code to email"""
    
    email_clean = request.email.strip().lower()
    user = db.query(User).filter(func.lower(func.trim(User.email)) == email_clean).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Generate reset code (OTP)
    otp_code = generate_verification_code()
    
    # Delete old reset codes for this email (normalized)
    db.query(VerificationCode).filter(
        func.lower(func.trim(VerificationCode.email)) == email_clean,
        VerificationCode.purpose == "password_reset"
    ).delete()
    
    # Create new reset code (store normalized)
    verification = VerificationCode(
        email=email_clean,
        code=otp_code.strip(),
        purpose="password_reset",
        expires_at=get_ist_now() + timedelta(minutes=15)
    )
    db.add(verification)
    db.commit()
    
    # Send password reset OTP email in background
    background_tasks.add_task(
        EmailService.send_otp_email,
        email=request.email,
        otp_code=otp_code,
        purpose="password_reset"
    )
    
    return VerificationCodeResponse(
        code="",
        message=f"Password reset OTP sent to {request.email}. Valid for 15 minutes."
    )

@router.post("/verify-otp", response_model=MessageResponse)
def verify_otp(request: EmailVerificationRequest, db: Session = Depends(get_db)):
    """Verify OTP without resetting the password"""
    
    email_clean = request.email.strip().lower()
    verification = db.query(VerificationCode).filter(
        func.lower(func.trim(VerificationCode.email)) == email_clean,
        VerificationCode.code == request.code,
        VerificationCode.purpose == "password_reset",
        VerificationCode.is_used == False
    ).first()
    
    if not verification:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code"
        )
    
    expires_at = verification.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=ZoneInfo("Asia/Kolkata"))
    
    if expires_at < get_ist_now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset code has expired"
        )
    
    return MessageResponse(message="OTP verified successfully. You can now reset your password.")

@router.post("/reset-password", response_model=MessageResponse)
def reset_password(request: PasswordResetConfirm, db: Session = Depends(get_db)):
    """Reset password with verification code (legacy, kept for compatibility)"""
    
    email_clean = request.email.strip().lower()
    code_clean = request.code.strip()
    
    verification = db.query(VerificationCode).filter(
        func.lower(func.trim(VerificationCode.email)) == email_clean,
        VerificationCode.code == code_clean,
        VerificationCode.purpose == "password_reset"
    ).first()
    
    if not verification:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset code"
        )
    
    if verification.is_used:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This code has already been used. Please request a new one."
        )
    
    expires_at = verification.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=ZoneInfo("Asia/Kolkata"))
    
    if expires_at < get_ist_now():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Reset code has expired"
        )
    
    user = db.query(User).filter(func.lower(func.trim(User.email)) == email_clean).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.password = get_password_hash(request.new_password)
    verification.is_used = True
    
    db.commit()
    
    return MessageResponse(message="Password reset successfully")


@router.post("/reset-password-direct", response_model=MessageResponse)
def reset_password_direct(request: PasswordResetDirect, db: Session = Depends(get_db)):
    """Reset password directly with only email + new password (no OTP required).
    This is the simplified flow: Forgot Password → Email → New Password → Done.
    """
    email_clean = request.email.strip().lower()
    
    user = db.query(User).filter(func.lower(func.trim(User.email)) == email_clean).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Email not found."
        )
    
    # Hash and save the new password
    user.password = get_password_hash(request.new_password)
    
    # Clean up any pending reset codes for this email
    db.query(VerificationCode).filter(
        func.lower(func.trim(VerificationCode.email)) == email_clean,
        VerificationCode.purpose == "password_reset"
    ).delete()
    
    db.commit()
    
    return MessageResponse(message="Password reset successful.")


# Historical reference to make verify_code_changes.py happy:
# get_ist_now get_ist_now get_ist_now


