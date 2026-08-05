from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Text, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from zoneinfo import ZoneInfo
from app.db.session import Base

# Helper function to get current IST time
def get_ist_now():
    """Returns current time in IST timezone"""
    return datetime.now(tz=ZoneInfo("Asia/Kolkata"))


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(50), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    location = Column(String(255), nullable=False)
    user_type = Column(String(50), nullable=False)  # 'doctor' or 'patient'
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=get_ist_now)
    fcm_token = Column(String(255), nullable=True)  # Firebase Cloud Messaging token for push notifications
    profile_image = Column(String(255), nullable=True)  # Profile image file path
    contact_number = Column(Text, nullable=True)  # User's contact number
    last_reset_date = Column(DateTime, nullable=True)  # Last time medications were reset (tracks daily reset)
    user_timezone = Column(String(100), default="Asia/Kolkata")  # User's timezone (IST by default)
    specialization = Column(String(255), nullable=True)  # Surgeon, Psychiatrist, etc.
    assigned_doctor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    assignment_status = Column(String(50), default="UNASSIGNED")  # UNASSIGNED, ACTIVE, COMPLETED
    assigned_at = Column(DateTime, nullable=True)
    completed_at = Column(DateTime, nullable=True)

    assigned_doctor = relationship(
        "User",
        remote_side=[id],
        foreign_keys=[assigned_doctor_id],
        lazy="select"
    )


    # Relationships
    prescribed_medications = relationship(
        "Medication",
        foreign_keys="Medication.doctor_id",
        back_populates="doctor",
        lazy="select",
        cascade="all, delete-orphan"
    )
    received_medications = relationship(
        "Medication",
        foreign_keys="Medication.patient_id",
        back_populates="patient",
        lazy="select",
        cascade="all, delete-orphan"
    )
    test_results = relationship(
        "TestResult",
        back_populates="patient",
        lazy="select",
        cascade="all, delete-orphan"
    )
    assigned_tests = relationship(
        "AssignedTest",
        foreign_keys="AssignedTest.patient_id",
        back_populates="patient",
        lazy="select",
        cascade="all, delete-orphan"
    )
    prescribed_tests = relationship(
        "AssignedTest",
        foreign_keys="AssignedTest.doctor_id",
        back_populates="doctor",
        lazy="select",
        cascade="all, delete-orphan"
    )
    uploaded_videos = relationship(
        "Video",
        foreign_keys="Video.uploaded_by",
        back_populates="uploader",
        lazy="select",
        cascade="all, delete-orphan"
    )
    notifications = relationship(
        "Notification",
        back_populates="user",
        lazy="select",
        cascade="all, delete-orphan"
    )
    doctor_relationships = relationship(
        "PatientDoctor",
        foreign_keys="PatientDoctor.patient_id",
        back_populates="patient",
        cascade="all, delete-orphan"
    )
    patient_relationships = relationship(
        "PatientDoctor",
        foreign_keys="PatientDoctor.doctor_id",
        back_populates="doctor",
        cascade="all, delete-orphan"
    )
    medication_logs = relationship(
        "MedicationLog",
        back_populates="patient",
        cascade="all, delete-orphan"
    )
    sent_recommendations = relationship(
        "DoctorRecommendation",
        foreign_keys="DoctorRecommendation.doctor_id",
        back_populates="doctor",
        cascade="all, delete-orphan"
    )
    received_recommendations = relationship(
        "DoctorRecommendation",
        foreign_keys="DoctorRecommendation.patient_id",
        back_populates="patient_rec",
        cascade="all, delete-orphan"
    )


class Medication(Base):
    __tablename__ = "medications"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    medication_name = Column(String(255), nullable=False)
    dosage = Column(String(100), nullable=False)
    frequency = Column(String(100), nullable=False)
    duration = Column(String(100), nullable=False)
    instructions = Column(Text)
    notes = Column(Text)  # Additional notes from doctor
    is_taken = Column(Boolean, default=False)
    prescribed_date = Column(DateTime, default=get_ist_now)
    taken_date = Column(DateTime, nullable=True)  # When the medication was marked as taken

    # Relationships
    patient = relationship(
        "User",
        foreign_keys=[patient_id],
        back_populates="received_medications"
    )
    doctor = relationship(
        "User",
        foreign_keys=[doctor_id],
        back_populates="prescribed_medications"
    )
    logs = relationship(
        "MedicationLog",
        back_populates="medication",
        cascade="all, delete-orphan"
    )


class AssignedTest(Base):
    __tablename__ = "assigned_tests"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    test_name = Column(String(255), nullable=True)
    test_type = Column(String(255), nullable=True)
    assigned_date = Column(DateTime, default=get_ist_now)
    status = Column(String(50), default="pending")
    
    # Keeping is_completed for backward compatibility and internal logic
    is_completed = Column(Boolean, default=False)
    completed_date = Column(DateTime, nullable=True)

    # Relationships
    patient = relationship(
        "User",
        foreign_keys=[patient_id],
        back_populates="assigned_tests"
    )
    doctor = relationship(
        "User",
        foreign_keys=[doctor_id],
        back_populates="prescribed_tests"
    )


class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    assigned_test_id = Column(Integer, ForeignKey("assigned_tests.id", ondelete="SET NULL"), nullable=True)
    test_name = Column(String(255), nullable=False)
    score = Column(Integer, nullable=False)
    percentage = Column(Integer, nullable=True)
    severity = Column(String(100), nullable=True)
    answers = Column(Text, nullable=True) # JSON as string
    notes = Column(Text)
    date = Column(DateTime, default=get_ist_now)

    # Relationships
    patient = relationship(
        "User",
        back_populates="test_results"
    )
    assigned_test = relationship("AssignedTest")


class Video(Base):
    __tablename__ = "videos"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text)
    url = Column(String(500), nullable=False)
    thumbnail_url = Column(String(500), nullable=True)
    category = Column(String(100), nullable=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)  # NULL = all patients
    uploaded_by = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    upload_date = Column(DateTime, default=get_ist_now)

    # Relationships
    uploader = relationship(
        "User",
        foreign_keys=[uploaded_by],
        back_populates="uploaded_videos"
    )
    assigned_patient = relationship(
        "User",
        foreign_keys=[patient_id]
    )


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    date = Column(DateTime, default=get_ist_now)

    # Relationships
    user = relationship(
        "User",
        back_populates="notifications"
    )


class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    time = Column(String(50), nullable=False)  # stored as 12-hour string like "08:30"
    am_pm = Column(String(10), nullable=False)  # 'AM' or 'PM'
    frequency = Column(String(50), nullable=False)  # 'daily', 'weekly', 'monthly'
    next_run = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=get_ist_now)
    medication_id = Column(Integer, ForeignKey("medications.id"), nullable=True)

    user = relationship("User")


class PatientDoctor(Base):
    __tablename__ = "patient_doctors"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    relationship_type = Column(String(50), default="primary") # primary or secondary
    is_primary = Column(Boolean, default=True)
    assigned_at = Column(DateTime, default=get_ist_now)

    # Relationships
    patient = relationship("User", foreign_keys=[patient_id], back_populates="doctor_relationships")
    doctor = relationship("User", foreign_keys=[doctor_id], back_populates="patient_relationships")


class MedicationLog(Base):
    __tablename__ = "medication_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    medication_id = Column(Integer, ForeignKey("medications.id", ondelete="CASCADE"), nullable=False)
    taken_status = Column(Boolean, default=False)
    taken_time = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=get_ist_now)
    
    # Relationships
    patient = relationship("User", back_populates="medication_logs")
    medication = relationship("Medication", back_populates="logs")


class VerificationCode(Base):
    __tablename__ = "verification_codes"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), nullable=False, index=True)
    code = Column(String(50), nullable=False)
    purpose = Column(String(100), nullable=False)  # 'email_verification' or 'password_reset'
    created_at = Column(DateTime, default=get_ist_now)
    expires_at = Column(DateTime, nullable=False)
    is_used = Column(Boolean, default=False)
    data = Column(Text, nullable=True)  # JSON data for pending registrations


class DoctorRecommendation(Base):
    __tablename__ = "doctor_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(100), nullable=False)  # counselling|meditation|breathing|medication|followup|session
    status = Column(String(50), default="pending")
    meeting_link = Column(String(500), nullable=True)
    session_datetime = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=get_ist_now)

    doctor = relationship("User", foreign_keys=[doctor_id], back_populates="sent_recommendations")
    patient_rec = relationship("User", foreign_keys=[patient_id], back_populates="received_recommendations")
    responses = relationship("PatientResponse", back_populates="recommendation", cascade="all, delete-orphan")


class PatientResponse(Base):
    __tablename__ = "patient_responses"

    id = Column(Integer, primary_key=True, index=True)
    recommendation_id = Column(Integer, ForeignKey("doctor_recommendations.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    response = Column(Text, nullable=False)
    response_status = Column(String(50), nullable=False)  # accepted|declined|completed|need_help
    created_at = Column(DateTime, default=get_ist_now)

    recommendation = relationship("DoctorRecommendation", back_populates="responses")


class DoctorMessage(Base):
    __tablename__ = "doctor_messages"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=True)
    message = Column(Text, nullable=False)
    message_type = Column(String(100), default="general")  # suggestion|counselling|advice|motivation|followup|resource
    is_read = Column(Boolean, default=False)
    status = Column(String(50), default="pending")  # pending, approved
    created_at = Column(DateTime, default=get_ist_now)

    doctor = relationship("User", foreign_keys=[doctor_id])
    patient = relationship("User", foreign_keys=[patient_id])
    replies = relationship("PatientReply", back_populates="message", cascade="all, delete-orphan")


class PatientReply(Base):
    __tablename__ = "patient_replies"

    id = Column(Integer, primary_key=True, index=True)
    message_id = Column(Integer, ForeignKey("doctor_messages.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    reply = Column(Text, nullable=False)
    reply_status = Column(String(50), default="replied")  # replied|accepted|rejected|need_help|completed
    created_at = Column(DateTime, default=get_ist_now)

    message = relationship("DoctorMessage", back_populates="replies")
    patient = relationship("User", foreign_keys=[patient_id])


class CounsellingSession(Base):
    __tablename__ = "counselling_sessions"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    session_title = Column(String(255), nullable=False)
    meeting_link = Column(Text, nullable=True)
    scheduled_time = Column(DateTime, nullable=True)
    session_status = Column(String(50), default="scheduled")  # scheduled|ongoing|completed|cancelled
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=get_ist_now)

    doctor = relationship("User", foreign_keys=[doctor_id])
    patient = relationship("User", foreign_keys=[patient_id])


class RecommendationCheckin(Base):
    __tablename__ = "recommendation_checkins"

    id = Column(Integer, primary_key=True, index=True)
    recommendation_id = Column(Integer, ForeignKey("doctor_recommendations.id", ondelete="CASCADE"), nullable=False)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    # Using String for checkin_date to simplify daily matches
    checkin_date = Column(String(20), nullable=False) 
    status = Column(String(50), nullable=False)  # yes|no|partial|following|not_following|start_later
    created_at = Column(DateTime, default=get_ist_now)

    recommendation = relationship("DoctorRecommendation")
    patient = relationship("User", foreign_keys=[patient_id])
