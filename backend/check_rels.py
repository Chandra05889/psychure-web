from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.models import User, PatientDoctor

def check_relationships():
    db = SessionLocal()
    try:
        print("\n" + "="*60)
        print("🕵️  RELATIONSHIP AUDIT")
        print("="*60)
        
        # 1. List all doctors
        doctors = db.query(User).filter(User.user_type == "doctor").all()
        print(f"👨‍⚕️ Doctors found: {len(doctors)}")
        for d in doctors:
            print(f"  - {d.name} (ID: {d.id}, Email: {d.email})")
            
        # 2. List all patients
        patients = db.query(User).filter(User.user_type == "patient").all()
        print(f"\n👤 Patients found: {len(patients)}")
        for p in patients:
            print(f"  - {p.name} (ID: {p.id}, Email: {p.email})")
            
        # 3. List relationships
        rels = db.query(PatientDoctor).all()
        print(f"\n🔗 Relationships (PatientDoctor) found: {len(rels)}")
        for r in rels:
            p = db.query(User).filter(User.id == r.patient_id).first()
            d = db.query(User).filter(User.id == r.doctor_id).first()
            p_name = p.name if p else "Unknown"
            d_name = d.name if d else "Unknown"
            print(f"  - {p_name} (PatID: {r.patient_id}) <-> {d_name} (DocID: {r.doctor_id}) [Primary: {r.is_primary}]")
            
        if len(patients) > 0 and len(doctors) > 0 and len(rels) == 0:
            print("\n🚨 CRITICAL: Patients and Doctors exist but NO relationship link found!")
            print("💡 This is why the dashboard is empty.")
            
        print("="*60 + "\n")
        
    finally:
        db.close()

if __name__ == "__main__":
    check_relationships()
