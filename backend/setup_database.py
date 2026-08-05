import os
import sys
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.db.session import SessionLocal, engine, Base
from app.models.models import User, Medication, TestResult, Video, VerificationCode
from app.core.security import get_password_hash

def setup_database():
    """ Initialize a fresh database with all tables and seed data. """
    print("🚀 Starting database initialization...")
    
    # Path to the database file
    db_path = "physioclinic.db"
    
    # Optional: Delete existing database to start fresh
    if os.path.exists(db_path):
        print(f"⚠️ Found existing database at {db_path}. Removing it for a fresh start...")
        try:
            os.remove(db_path)
            print("✅ Existing database removed.")
        except Exception as e:
            print(f"❌ Could not remove database: {e}")
            sys.exit(1)

    # Create all tables
    print("🛠️ Creating tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Tables created successfully.")

    db = SessionLocal()
    try:
        # 1. Create a Default Doctor
        print("👨‍⚕️ Seeding doctor account...")
        doctor = User(
            name="Dr. Smith",
            age=45,
            gender="Male",
            email="doctor@example.com",
            password=get_password_hash("password123"),
            location="City General Hospital",
            user_type="doctor",
            is_verified=True,
            contact_number="9876543210"
        )
        db.add(doctor)
        db.commit()
        db.refresh(doctor)
        print(f"✅ Created doctor: {doctor.email} (ID: {doctor.id})")

        # 2. Create a Default Patient
        print("👤 Seeding patient accounts...")
        patient = User(
            name="John Doe",
            age=30,
            gender="Male",
            email="patient@example.com",
            password=get_password_hash("password123"),
            location="Downtown",
            user_type="patient",
            is_verified=True,
            contact_number="1234567890"
        )
        db.add(patient)
        db.commit()
        db.refresh(patient)
        print(f"✅ Created patient: {patient.email} (ID: {patient.id})")

        # 3. Prescribe some medications to the patient
        print("💊 Prescribing medications...")
        medications = [
            Medication(
                patient_id=patient.id,
                doctor_id=doctor.id,
                medication_name="Aspirin",
                dosage="100mg",
                frequency="Once daily",
                duration="30 days",
                instructions="Take with water after breakfast",
                is_taken=False
            ),
            Medication(
                patient_id=patient.id,
                doctor_id=doctor.id,
                medication_name="Vitamin D",
                dosage="1000 IU",
                frequency="Once daily",
                duration="60 days",
                instructions="Take with lunch",
                is_taken=False
            )
        ]
        db.add_all(medications)
        db.commit()
        print(f"✅ Prescribed {len(medications)} medications to {patient.name}.")

        # 4. Seed some sample videos
        print("🎥 Seeding wellness videos...")
        videos = [
            Video(
                title="Mindfulness Meditation",
                description="A guided meditation for daily calm.",
                url="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                thumbnail_url="https://images.unsplash.com/photo-1506126613408-eca07ce68773",
                category="Mental Wellness",
                uploaded_by=doctor.id
            ),
            Video(
                title="Stress Relief Exercises",
                description="Simple exercises to reduce stress.",
                url="http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
                thumbnail_url="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b",
                category="Physical Health",
                uploaded_by=doctor.id
            )
        ]
        db.add_all(videos)
        db.commit()
        print(f"✅ Seeded {len(videos)} wellness videos.")

        print("\n✨ Database initialization complete! ✨")
        print("-" * 40)
        print("Login Credentials:")
        print(f"Doctor: {doctor.email} | password123")
        print(f"Patient: {patient.email} | password123")
        print("-" * 40)

    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    setup_database()
