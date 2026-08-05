import sys
import os
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.models import User

def audit_users():
    """Audit user database records for production consistency."""
    db = SessionLocal()
    try:
        print("\n" + "="*60)
        print("🕵️  DATABASE INTEGRITY AUDIT")
        print("="*60)
        
        users = db.query(User).all()
        print(f"📊 Total users found: {len(users)}")
        
        issues_found = 0
        for user in users:
            print(f"\n🔍 Checking User ID: {user.id} ({user.email})")
            
            # Check required fields
            is_valid = True
            missing_fields = []
            
            if not user.name: missing_fields.append("name")
            if not user.email: missing_fields.append("email")
            if not user.user_type: missing_fields.append("user_type")
            if not user.password: missing_fields.append("password")
            
            if missing_fields:
                print(f"  ❌ MISSING REQUIRED FIELDS: {', '.join(missing_fields)}")
                is_valid = False
            else:
                print(f"  ✅ Basic profile data present")
            
            # Check for valid role
            if user.user_type not in ["doctor", "patient", "counselor", "admin"]:
                                print(f"  ❌ INVALID ROLE: '{user.user_type}'")
                                is_valid = False
            else:
                print(f"  ✅ Role is valid: {user.user_type}")
            
            if not is_valid:
                issues_found += 1
        
        print("\n" + "="*60)
        if issues_found == 0:
            print("💎 DATABASE INTEGRITY: PERFECT")
        else:
            print(f"⚠️  DATABASE INTEGRITY: {issues_found} users have issues")
        print("="*60 + "\n")
        
    finally:
        db.close()

if __name__ == "__main__":
    audit_users()
