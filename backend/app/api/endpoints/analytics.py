from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime
from app.db.session import get_db
from app.models.models import User, TestResult, Medication, MedicationLog, CounsellingSession
from app.api.deps import get_current_user
from pydantic import BaseModel

router = APIRouter()

# ══════════════════════════════════════════
# Schemas
# ══════════════════════════════════════════

class RecoveryAnalytics(BaseModel):
    patient_id: int
    patient_name: str
    recovery_percentage: int
    recovery_stage: str  # Critical|Severe|Moderate|Improving|Stable|Recovered
    mood_trend: str      # Declining|Stable|Improving|Positive
    medication_adherence: int
    counselling_attendance: int
    latest_phq9: Optional[int] = None
    latest_gad7: Optional[int] = None

# ══════════════════════════════════════════
# Engine Core
# ══════════════════════════════════════════

def _calculate_recovery(patient_id: int, db: Session) -> RecoveryAnalytics:
    patient = db.query(User).filter(User.id == patient_id).first()
    if not patient:
        return None

    # Load recent tests
    tests = db.query(TestResult).filter(TestResult.patient_id == patient_id).order_by(TestResult.test_date.desc()).all()
    phq9 = next((t.score for t in tests if t.test_name == "PHQ-9"), None)
    gad7 = next((t.score for t in tests if t.test_name == "GAD-7"), None)

    # Base score
    total_score = 0
    max_score = 0

    if phq9 is not None:
        max_score += 27
        total_score += (27 - phq9)
    if gad7 is not None:
        max_score += 21
        total_score += (21 - gad7)
    
    # Medication adherence
    total_meds = db.query(Medication).count() # Just approximation for now if patient meds aren't mapped
    taken_meds = db.query(Medication).filter(Medication.is_taken == True).count()
    med_adherence = int((taken_meds / total_meds * 100)) if total_meds > 0 else 0

    # Sessions
    total_sessions = db.query(CounsellingSession).filter(CounsellingSession.patient_id == patient_id).count()
    completed_sessions = db.query(CounsellingSession).filter(
        CounsellingSession.patient_id == patient_id,
        CounsellingSession.session_status == "completed"
    ).count()
    session_adherence = int((completed_sessions / total_sessions * 100)) if total_sessions > 0 else 0

    # Calculate percentage
    base_percent = int((total_score / max_score * 100)) if max_score > 0 else 50
    final_percentage = int((base_percent * 0.6) + (med_adherence * 0.2) + (session_adherence * 0.2))

    # Stage
    stage = "Critical"
    if final_percentage >= 90: stage = "Recovered"
    elif final_percentage >= 75: stage = "Stable"
    elif final_percentage >= 50: stage = "Improving"
    elif final_percentage >= 35: stage = "Moderate"
    elif final_percentage >= 20: stage = "Severe"
    
    # Trend
    trend = "Improving"
    if len(tests) >= 2:
        if tests[0].score > tests[1].score: trend = "Declining"
        elif tests[0].score == tests[1].score: trend = "Stable"
        else: trend = "Positive"

    return RecoveryAnalytics(
        patient_id=patient_id,
        patient_name=patient.name or "Unknown",
        recovery_percentage=final_percentage,
        recovery_stage=stage,
        mood_trend=trend,
        medication_adherence=med_adherence,
        counselling_attendance=total_sessions,
        latest_phq9=phq9,
        latest_gad7=gad7
    )

# ══════════════════════════════════════════
# APIs
# ══════════════════════════════════════════

@router.get("/{patient_id}", response_model=RecoveryAnalytics)
def get_patient_recovery(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get recovery analytics for a specific patient"""
    res = _calculate_recovery(patient_id, db)
    if not res: raise HTTPException(status_code=404, detail="Patient not found")
    return res

@router.get("/all", response_model=List[RecoveryAnalytics])
def get_all_patients_recovery(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Examiner: view all patients' recovery stage"""
    if current_user.user_type not in ("doctor", "examiner"):
        raise HTTPException(status_code=403, detail="Access denied")

    patients = db.query(User).filter(User.user_type == "patient").all()
    results = []
    for p in patients:
        res = _calculate_recovery(p.id, db)
        if res: results.append(res)
    return results
