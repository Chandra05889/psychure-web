from app.db.session import SessionLocal
from app.models.models import User, PatientDoctor

db = SessionLocal()
doctor = db.query(User).filter(User.user_type == 'doctor').first()
patients = db.query(User).filter(User.user_type == 'patient').all()

for p in patients:
    existing = db.query(PatientDoctor).filter_by(patient_id=p.id).first()
    if not existing:
        db.add(PatientDoctor(patient_id=p.id, doctor_id=doctor.id, relationship_type='primary', is_primary=True))
db.commit()
print("Assigned patients to doctor:", doctor.email)
