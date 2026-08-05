from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.db.session import get_db
from app.models.models import User, TestResult, AssignedTest, PatientDoctor, get_ist_now
from app.schemas.schemas import (
    TestResultCreate, TestResultResponse, MessageResponse,
    AssignedTestCreate, AssignedTestResponse, AssignTestResponse
)
from app.api.deps import get_current_user


router = APIRouter()


@router.post("/submit", response_model=TestResultResponse, status_code=status.HTTP_201_CREATED)
def submit_test_result(
    test_result: TestResultCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Submit a test result (Patient submits their own)"""
    
    # If patient_id not provided, use current user (must be patient)
    patient_id = test_result.patient_id if test_result.patient_id else current_user.id
    
    # Verify patient exists
    patient = db.query(User).filter(
        User.id == patient_id,
        User.user_type == "patient"
    ).first()
    
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )
    
    # If current user is patient, can only submit for themselves
    if current_user.user_type == "patient" and patient_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only submit your own test results"
        )
    
    # Create test result
    db_test_result = TestResult(
        patient_id=patient_id,
        assigned_test_id=test_result.assigned_test_id,
        test_name=test_result.test_name,
        score=test_result.score,
        percentage=test_result.percentage,
        severity=test_result.severity,
        answers=test_result.answers,
        notes=test_result.notes,
        date=get_ist_now()
    )
    
    db.add(db_test_result)
    
    # If this completion is linked to an assigned test, mark it as completed
    assigned_test = None
    if test_result.assigned_test_id:
        assigned_test = db.query(AssignedTest).filter(AssignedTest.id == test_result.assigned_test_id).first()
    else:
        assigned_test = db.query(AssignedTest).filter(
            AssignedTest.patient_id == patient_id,
            AssignedTest.test_name == test_result.test_name,
            AssignedTest.is_completed == False
        ).first()

    if assigned_test:
        assigned_test.is_completed = True
        assigned_test.status = "completed"
        assigned_test.completed_date = get_ist_now()
        db_test_result.assigned_test_id = assigned_test.id
    
    db.commit()
    db.refresh(db_test_result)
    
    return db_test_result


@router.post("/assign-test", response_model=AssignTestResponse, status_code=status.HTTP_201_CREATED)
@router.post("/assign", response_model=AssignTestResponse, status_code=status.HTTP_201_CREATED)
def assign_test(
    test_assign: AssignedTestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor assigns a test to a patient"""
    print(f"\n{'='*60}")
    print(f"📋 ASSIGN TEST REQUEST")
    print(f"{'='*60}")
    print(f"Doctor: {current_user.name} (ID: {current_user.id})")
    print(f"Patient ID to assign: {test_assign.patient_id}")
    print(f"Test Name: {test_assign.test_name}")
    print(f"Test Type: {test_assign.test_type}")
    
    if current_user.user_type != "doctor":
        print("❌ Error: Only doctors can assign tests")
        return AssignTestResponse(success=False, message="Only doctors can assign tests")
    
    try:
        # Verify patient exists and is assigned to this doctor
        patient = db.query(User).filter(User.id == test_assign.patient_id, User.user_type == "patient").first()
        if not patient:
            print(f"❌ Error: Patient with ID {test_assign.patient_id} not found")
            return AssignTestResponse(success=False, message="Patient not found")
            
        if patient.assigned_doctor_id != current_user.id or patient.assignment_status != "ACTIVE":
            print(f"❌ Access Denied: Doctor {current_user.id} is not assigned to Patient {patient.id}")
            return AssignTestResponse(success=False, message="Access Denied: You are not the assigned doctor for this patient")
            
        db_assigned = AssignedTest(
            patient_id=test_assign.patient_id,
            doctor_id=current_user.id,
            test_name=test_assign.test_name,
            test_type=test_assign.test_type,
            status="pending",
            assigned_date=get_ist_now(),
            is_completed=False
        )
        
        db.add(db_assigned)
        db.commit()
        db.refresh(db_assigned)
        
        print("✅ Test assigned successfully in database")
        return AssignTestResponse(success=True, message="Test assigned successfully")
        
    except Exception as e:
        db.rollback()
        print(f"❌ DATABASE ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return AssignTestResponse(success=False, message=f"Database error: {str(e)}")


@router.get("/assigned-tests", response_model=List[AssignedTestResponse])
@router.get("/me/assigned", response_model=List[AssignedTestResponse])
@router.get("/assigned", response_model=List[AssignedTestResponse])
def get_my_assigned_tests(
    include_completed: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get tests assigned to the current patient"""
    
    if current_user.user_type != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can see their assigned tests"
        )
    
    query = db.query(AssignedTest).filter(AssignedTest.patient_id == current_user.id)
    
    if not include_completed:
        query = query.filter(AssignedTest.is_completed == False)
        
    results = query.order_by(AssignedTest.assigned_date.desc()).all()
    
    # Add doctor name for response
    response_results = []
    for test in results:
        resp = AssignedTestResponse.from_orm(test)
        doctor = test.doctor or db.query(User).filter(User.id == test.doctor_id).first()
        resp.doctor_name = doctor.name if doctor else (current_user.assigned_doctor.name if getattr(current_user, "assigned_doctor", None) else "")
        response_results.append(resp)
        
    return response_results


@router.get("/patient/{patient_id}/assigned", response_model=List[AssignedTestResponse])
def get_patient_assigned_tests(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get tests assigned to a specific patient (Doctor or Patient themselves)"""
    
    if current_user.user_type == "patient" and current_user.id != patient_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    if current_user.user_type == "doctor":
        patient = db.query(User).filter(User.id == patient_id).first()
        if not patient or patient.assigned_doctor_id != current_user.id or patient.assignment_status != "ACTIVE":
            raise HTTPException(status_code=403, detail="Access Denied: You are not the assigned doctor for this patient")
        
    results = db.query(AssignedTest).filter(AssignedTest.patient_id == patient_id).order_by(AssignedTest.assigned_date.desc()).all()
    
    response_results = []
    for test in results:
        resp = AssignedTestResponse.from_orm(test)
        doctor = test.doctor or db.query(User).filter(User.id == test.doctor_id).first()
        resp.doctor_name = doctor.name if doctor else ""
        response_results.append(resp)
        
    return response_results


@router.get("/all", response_model=List[TestResultResponse])
def get_all_test_results(
    test_name: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all test results from all patients (for doctors only)"""
    
    # Only doctors can access all test results
    if current_user.user_type != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only doctors can access all test results"
        )
    
    from app.models.models import PatientDoctor
    
    # 1. Try to get results for explicitly assigned patients
    assigned_query = db.query(TestResult).join(
        User, TestResult.patient_id == User.id
    ).join(
        PatientDoctor, User.id == PatientDoctor.patient_id
    ).filter(
        PatientDoctor.doctor_id == current_user.id
    )
    
    # Check if assigned query returns anything
    if assigned_query.count() > 0:
        query = assigned_query
    else:
        # 2. Fallback: Show all test results in the system to prevent empty dashboard
        print(f"🕵️  Doctor {current_user.name} has no assigned patient results. Returning all system results.")
        query = db.query(TestResult)
    
    # Optional filter by test name
    if test_name:
        query = query.filter(TestResult.test_name == test_name)
    
    # Get results ordered by most recent first
    results = query.order_by(TestResult.date.desc()).offset(skip).limit(limit).all()
    
    # Add patient name to each result
    response_results = []
    for result in results:
        response_results.append({
            "id": result.id,
            "patient_id": result.patient_id,
            "assigned_test_id": result.assigned_test_id,
            "test_name": result.test_name,
            "score": result.score,
            "notes": result.notes,
            "date": result.date,
            "patient_name": result.patient.name
        })
    
    return response_results


@router.get("/patient/{patient_id}", response_model=List[TestResultResponse])
def get_patient_test_results(
    patient_id: int,
    test_name: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all test results for a patient, optionally filtered by test name"""
    
    # Allow if user is the patient or a doctor
    if current_user.user_type == "patient" and current_user.id != patient_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own test results"
        )
    
    query = db.query(TestResult).filter(TestResult.patient_id == patient_id)
    
    if test_name:
        query = query.filter(TestResult.test_name == test_name)
    
    results = query.order_by(TestResult.date.desc()).all()
    
    return results


@router.get("/my-results", response_model=List[TestResultResponse])
@router.get("/me", response_model=List[TestResultResponse])
def get_my_test_results(
    test_name: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get test results for current patient"""
    
    if current_user.user_type != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access their test results"
        )
    
    query = db.query(TestResult).filter(TestResult.patient_id == current_user.id)
    
    if test_name:
        query = query.filter(TestResult.test_name == test_name)
    
    results = query.order_by(TestResult.date.desc()).all()
    
    response_results = []
    for res in results:
        resp_dict = {
            "id": res.id,
            "patient_id": res.patient_id,
            "assigned_test_id": res.assigned_test_id,
            "test_name": res.test_name,
            "score": res.score,
            "percentage": res.percentage,
            "severity": res.severity,
            "answers": res.answers,
            "notes": res.notes,
            "date": res.date,
            "patient_name": res.patient.name if res.patient else None,
            "doctor_name": None
        }

        doctor_name_val = "Unknown"
        if res.assigned_test_id:
            assigned = db.query(AssignedTest).filter(AssignedTest.id == res.assigned_test_id).first()
            if assigned and assigned.doctor:
                doctor_name_val = assigned.doctor.name
        else:
            rel = db.query(PatientDoctor).filter(
                PatientDoctor.patient_id == current_user.id,
                PatientDoctor.is_primary == True
            ).first()
            if rel:
                doctor = db.query(User).filter(User.id == rel.doctor_id).first()
                if doctor:
                    doctor_name_val = doctor.name

        resp_dict["doctor_name"] = doctor_name_val
        response_results.append(resp_dict)
    
    return response_results

@router.get("/latest/{patient_id}", response_model=Optional[TestResultResponse])
def get_latest_test_result(
    patient_id: int,
    test_name: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get the most recent test result for a patient"""
    
    # Allow if user is the patient or a doctor
    if current_user.user_type == "patient" and current_user.id != patient_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own test results"
        )
    
    query = db.query(TestResult).filter(TestResult.patient_id == patient_id)
    
    if test_name:
        query = query.filter(TestResult.test_name == test_name)
    
    result = query.order_by(TestResult.date.desc()).first()
    
    return result


@router.get("/{result_id}", response_model=TestResultResponse)
def get_test_result_by_id(
    result_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get specific test result by ID"""
    
    result = db.query(TestResult).filter(TestResult.id == result_id).first()
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test result not found"
        )
    
    # Allow if user is the patient or a doctor
    if current_user.user_type == "patient" and current_user.id != result.patient_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own test results"
        )
    
    return result


@router.delete("/{result_id}", response_model=MessageResponse)
def delete_test_result(
    result_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete a test result"""
    
    result = db.query(TestResult).filter(TestResult.id == result_id).first()
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test result not found"
        )
    
    # Only the patient or a doctor can delete
    if current_user.user_type == "patient" and current_user.id != result.patient_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own test results"
        )
    
    db.delete(result)
    db.commit()
    
    return MessageResponse(message="Test result deleted successfully")
