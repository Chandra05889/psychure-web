from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.models import User, PatientDoctor

def heal_relationships():
    db = SessionLocal()
    try:
        print("\n" + "="*60)
        print("🩹 HEALING DATABASE RELATIONSHIPS")
        print("="*60)
        
        # 1. Get the first doctor in the system
        doctor = db.query(User).filter(User.user_type == "doctor").first()
        if not doctor:
            print("❌ No doctor found in system. Cannot heal relationships.")
            return
            
        print(f"👨‍⚕️ Primary Healer: {doctor.name} (ID: {doctor.id})")
        
        # 2. Get all patients
        patients = db.query(User).filter(User.user_type == "patient").all()
        print(f"📊 Total patients to check: {len(patients)}")
        
        linked_count = 0
        for patient in patients:
            # Check if relationship already exists
            exists = db.query(PatientDoctor).filter(
                PatientDoctor.patient_id == patient.id,
                PatientDoctor.doctor_id == doctor.id
            ).first()
            
            if not exists:
                print(f"🔗 Linking orphan patient: {patient.name} (ID: {patient.id}) -> {doctor.name}")
                rel = PatientDoctor(
                    patient_id=patient.id,
                    doctor_id=doctor.id,
                    relationship_type="primary",
                    is_primary=True
                )
                db.add(rel)
                linked_count += 1
            else:
                print(f"✅ Patient already linked: {patient.name}")
                
        db.commit()
        print("\n" + "="*60)
        print(f"🎉 HEALING COMPLETE: {linked_count} relationships restored.")
        print("="*60 + "\n")
        
    finally:
        db.close()

if __name__ == "__main__":
    heal_relationships()
