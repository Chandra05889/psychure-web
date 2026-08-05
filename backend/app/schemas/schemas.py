from pydantic import BaseModel, EmailStr, Field, field_validator, ConfigDict, model_validator
from typing import Optional, List
from datetime import datetime

# ==================== User Schemas ====================

class UserBase(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    age: Optional[int] = Field(None, ge=1, le=150)
    gender: Optional[str] = Field(None, max_length=50)
    email: str = Field(..., min_length=5)  # Changed from EmailStr for more flexibility
    location: Optional[str] = Field(None, max_length=100)
    user_type: str  # 'doctor' or 'patient'
    contact_number: Optional[str] = None  # User's contact number
    specialization: Optional[str] = None  # Surgeon, Psychiatrist, etc.
    
    model_config = ConfigDict(str_strip_whitespace=True)
    
    @field_validator('email')
    @classmethod
    def validate_email(cls, v):
        if '@' not in v or '.' not in v:
            raise ValueError('Invalid email format')
        return v.lower()
    
    @field_validator('user_type')
    @classmethod
    def validate_user_type(cls, v):
        if v.lower() not in ['doctor', 'patient']:
            raise ValueError('user_type must be "doctor" or "patient"')
        return v.lower()

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    location: Optional[str] = None
    contact_number: Optional[str] = None

class UserResponse(UserBase):
    id: int
    is_verified: bool
    created_at: datetime
    profile_image: Optional[str] = None
    contact_number: Optional[str] = None
    assigned_medications: Optional[int] = 0
    completed_medications: Optional[int] = 0
    remaining_medications: Optional[int] = 0
    total_days: Optional[int] = 0
    completed_days: Optional[int] = 0
    remaining_days: Optional[int] = 0
    tree_stage: Optional[int] = 0
    healing_percentage: Optional[int] = 0
    assigned_doctor_id: Optional[int] = None
    assignment_status: Optional[str] = "UNASSIGNED"
    assigned_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    assigned_doctor_name: Optional[str] = None
    
    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: str
    password: str
    user_type: Optional[str] = None  # Optional: check if user matches this role


class UserLoginResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str
    user_type: str
    profile_image: Optional[str] = None

class Token(BaseModel):
    success: bool = True
    access_token: str
    token: Optional[str] = None # Alias for access_token
    token_type: str
    user: UserLoginResponse

# ==================== Medication Schemas ====================

class MedicationBase(BaseModel):
    medication_name: str
    dosage: str
    frequency: str
    duration: str
    instructions: Optional[str] = None
    notes: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def map_camel_case(cls, data):
        if isinstance(data, dict):
            if 'medicationName' in data and 'medication_name' not in data:
                data['medication_name'] = data['medicationName']
        return data

class MedicationCreate(MedicationBase):
    patient_id: int

    @model_validator(mode='before')
    @classmethod
    def map_camel_case_create(cls, data):
        if isinstance(data, dict):
            if 'patientId' in data and 'patient_id' not in data:
                data['patient_id'] = data['patientId']
        return data

class MedicationResponse(MedicationBase):
    id: int
    patient_id: int
    doctor_id: int
    doctor_name: Optional[str] = None  # Name of the prescribing doctor
    is_taken: bool
    prescribed_date: datetime
    taken_date: Optional[datetime] = None  # When the medication was marked as taken
    
    model_config = ConfigDict(from_attributes=True)

class MedicationListCreate(BaseModel):
    patient_id: int
    medications: Optional[List[MedicationBase]] = None
    medication_name: Optional[str] = None
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    instructions: Optional[str] = None
    notes: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def map_camel_case_list(cls, data):
        if isinstance(data, dict):
            if 'patientId' in data and 'patient_id' not in data:
                data['patient_id'] = data['patientId']
            if 'medicationName' in data and 'medication_name' not in data:
                data['medication_name'] = data['medicationName']
        return data

# ==================== Test Result Schemas ====================

class TestResultBase(BaseModel):
    test_name: str
    score: int
    percentage: Optional[int] = None
    severity: Optional[str] = None
    answers: Optional[str] = None
    notes: Optional[str] = None

class TestResultCreate(TestResultBase):
    patient_id: Optional[int] = None
    assigned_test_id: Optional[int] = None

class TestResultResponse(TestResultBase):
    id: int
    patient_id: int
    assigned_test_id: Optional[int] = None
    date: datetime
    patient_name: Optional[str] = None
    doctor_name: Optional[str] = None
    
    class Config:
        from_attributes = True

# ==================== Assigned Test Schemas ====================

class AssignedTestBase(BaseModel):
    test_name: str
    test_type: Optional[str] = None
    description: Optional[str] = None

class AssignedTestCreate(AssignedTestBase):
    patient_id: int

class AssignedTestResponse(AssignedTestBase):
    id: int
    patient_id: int
    doctor_id: int
    doctor_name: Optional[str] = None
    assigned_date: datetime
    status: str
    is_completed: bool
    completed_date: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)

# ==================== Patient-Doctor Relationship Schemas ====================

class PatientDoctorBase(BaseModel):
    patient_id: int
    doctor_id: int
    relationship_type: str = "primary"
    is_primary: bool = True

class PatientDoctorCreate(PatientDoctorBase):
    pass

class PatientDoctorResponse(PatientDoctorBase):
    id: int
    assigned_at: datetime
    doctor_name: Optional[str] = None
    patient_name: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class PatientDoctorUpdate(BaseModel):
    relationship_type: Optional[str] = None
    is_primary: Optional[bool] = None

# ==================== Video Schemas ====================

class VideoBase(BaseModel):
    title: str
    description: Optional[str] = None
    url: str
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None
    patient_id: Optional[int] = None  # NULL = all patients

class VideoCreate(VideoBase):
    pass

class VideoResponse(VideoBase):
    id: int
    uploaded_by: int
    doctor_name: Optional[str] = None
    upload_date: datetime
    
    model_config = ConfigDict(from_attributes=True)

# ==================== Notification Schemas ====================

class NotificationBase(BaseModel):
    title: str
    message: str

class NotificationCreate(NotificationBase):
    user_id: int

class NotificationResponse(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    date: datetime
    
    class Config:
        from_attributes = True


# ==================== Reminder Schemas ====================
class ReminderBase(BaseModel):
    title: str
    message: str
    time: str  # 12-hour HH:MM
    am_pm: str  # 'AM' or 'PM'
    frequency: str  # 'daily'|'weekly'|'monthly'
    medication_id: Optional[int] = None

class ReminderCreate(ReminderBase):
    pass

class ReminderResponse(ReminderBase):
    id: int
    user_id: int
    medication_id: Optional[int] = None
    next_run: Optional[datetime] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ==================== Verification Schemas ====================

class EmailVerificationRequest(BaseModel):
    email: EmailStr
    code: str



class VerificationCodeResponse(BaseModel):
    code: str
    message: str

# ==================== Dashboard Schemas ====================

class DoctorDashboard(BaseModel):
    total_patients: int
    today_appointments: int
    active_patients: int
    recent_patients: List[UserResponse]

class PatientDashboard(BaseModel):
    tree_level: int
    total_days: int = 0
    completed_days: int = 0
    remaining_days: int = 0
    total_taken: int = 0
    total_medications: int = 0
    percentage: int = 0
    stage_name: Optional[str] = "Small Seed"
    pending_medications: int = 0
    recent_test_score: Optional[int] = None
    recent_medications: List[MedicationResponse] = []

# ==================== Generic Response ====================

class MessageResponse(BaseModel):
    message: str
    success: bool = True
    image_url: str = None  # Optional image URL for profile image uploads

class AssignTestResponse(BaseModel):
    success: bool
    message: str

class TreeLevelResponse(BaseModel):
    tree_level: int
    total_days: int = 0
    completed_days: int = 0
    remaining_days: int = 0
    total_taken: int = 0
    total_medications: int = 0
    percentage: int = 0
    max_level: int = 4
    stage_name: Optional[str] = "Small Seed"
    message: Optional[str] = None

# ==================== FCM Token Schema ====================
class FCMTokenRequest(BaseModel):
    fcm_token: str

# ==================== ML Prediction Schemas ====================

class RecoveryRecommendation(BaseModel):
    priority: str  # HIGH, MEDIUM, LOW
    category: str  # Medication Adherence, Treatment Plan, Recovery Trend, General
    recommendation: str
    impact: str

class FeatureImportance(BaseModel):
    medication_adherence: float
    avg_test_score: float
    test_score_trend: float
    days_in_treatment: float
    medication_count: float

class DataPoints(BaseModel):
    medication_adherence: float
    avg_test_score: float
    test_score_trend: float
    days_in_treatment: int
    medication_count: int

class RecoveryPredictionResponse(BaseModel):
    patient_id: int
    recovery_score: float
    score_percentage: str  # e.g., "85.3%"
    status: str  # EXCELLENT, GOOD, MODERATE, POOR, CRITICAL
    message: str
    confidence_level: str  # HIGH, MEDIUM, LOW
    recommendations: List[RecoveryRecommendation]
    data_points: DataPoints
    feature_importance: FeatureImportance
    predicted_at: datetime
    
    class Config:
        from_attributes = True


# ==================== Medication Log Schemas ====================

class MedicationLogResponse(BaseModel):
    id: int
    patient_id: int
    medication_id: int
    taken_status: bool
    taken_time: Optional[datetime] = None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


# ==================== Password Reset Schemas ====================

class PasswordResetRequest(BaseModel):
    email: str

class PasswordResetConfirm(BaseModel):
    email: str
    code: str
    new_password: str

class PasswordResetDirect(BaseModel):
    """Simplified reset: only email + new password, no OTP required."""
    email: str
    new_password: str