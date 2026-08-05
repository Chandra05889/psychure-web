from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.session import get_db
from app.models.models import User, PatientDoctor
from app.api.deps import get_current_user
from pydantic import BaseModel
from datetime import datetime
from app.schemas.schemas import MessageResponse

router = APIRouter()

# ────────────────────────────────────────
# Lazy-import helpers (avoid circular deps)
# ────────────────────────────────────────

def _get_rec_model():
    from app.models.models import DoctorRecommendation
    return DoctorRecommendation

def _get_resp_model():
    from app.models.models import PatientResponse
    return PatientResponse


# ────────────────────────────────────────
# Pydantic schemas (inline for simplicity)
# ────────────────────────────────────────

class RecommendationCreate(BaseModel):
    patient_id: int
    title: str
    message: str
    type: str  # counselling|meditation|breathing|medication|followup|emergency_support|session
    meeting_link: Optional[str] = None
    session_datetime: Optional[str] = None


class RecommendationOut(BaseModel):
    id: int
    doctor_id: int
    patient_id: int
    title: str
    message: str
    type: str
    status: str
    created_at: datetime
    doctor_name: Optional[str] = None
    meeting_link: Optional[str] = None
    session_datetime: Optional[str] = None

    class Config:
        from_attributes = True


class ResponseCreate(BaseModel):
    recommendation_id: int
    response: str
    response_status: str  # accepted|declined|completed|need_help


class ResponseOut(BaseModel):
    id: int
    recommendation_id: int
    patient_id: int
    response: str
    response_status: str
    created_at: datetime

    class Config:
        from_attributes = True


class CheckinCreate(BaseModel):
    recommendation_id: int
    checkin_date: str  # YYYY-MM-DD
    status: str  # yes|no|partial|following|not_following|start_later


class CheckinOut(BaseModel):
    id: int
    recommendation_id: int
    patient_id: int
    checkin_date: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class AdherenceStats(BaseModel):
    patient_id: int
    patient_name: str
    total_recommendations: int
    following_count: int
    adherence_percentage: float
    last_update: Optional[datetime] = None


# ────────────────────────────────────────
# DOCTOR ENDPOINTS
# ────────────────────────────────────────

@router.post("/send", response_model=RecommendationOut)
def send_recommendation(
    data: RecommendationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor sends a recommendation/advice to a patient"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can send recommendations")

    patient = db.query(User).filter(User.id == data.patient_id, User.user_type == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    Rec = _get_rec_model()
    rec = Rec(
        doctor_id=current_user.id,
        patient_id=data.patient_id,
        title=data.title,
        message=data.message,
        type=data.type,
        status="pending",
        meeting_link=data.meeting_link,
        session_datetime=data.session_datetime
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)

    result = RecommendationOut.from_orm(rec)
    result.doctor_name = current_user.name
    return result


@router.get("/sent", response_model=List[RecommendationOut])
def get_sent_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor views all recommendations they sent"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can view sent recommendations")

    Rec = _get_rec_model()
    recs = db.query(Rec).filter(Rec.doctor_id == current_user.id).order_by(Rec.created_at.desc()).all()

    results = []
    for r in recs:
        out = RecommendationOut.from_orm(r)
        out.doctor_name = current_user.name
        results.append(out)
    return results


@router.get("/patient/{patient_id}/responses")
def get_patient_responses_for_doctor(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor sees patient responses to their recommendations"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can view patient responses")

    Resp = _get_resp_model()
    responses = db.query(Resp).filter(Resp.patient_id == patient_id).order_by(Resp.created_at.desc()).all()
    return [ResponseOut.from_orm(r) for r in responses]


@router.put("/{rec_id}/approve", response_model=RecommendationOut)
def approve_recommendation(
    rec_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor approves a pending recommendation"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can approve recommendations")

    Rec = _get_rec_model()
    rec = db.query(Rec).filter(Rec.id == rec_id, Rec.doctor_id == current_user.id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    rec.status = "approved"
    db.commit()
    db.refresh(rec)
    
    out = RecommendationOut.from_orm(rec)
    out.doctor_name = current_user.name
    return out


@router.delete("/{rec_id}", response_model=MessageResponse)
def delete_recommendation(
    rec_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor deletes a recommendation"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can delete recommendations")

    Rec = _get_rec_model()
    rec = db.query(Rec).filter(Rec.id == rec_id, Rec.doctor_id == current_user.id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    db.delete(rec)
    db.commit()
    
    return MessageResponse(message="Recommendation deleted successfully", success=True)


# ────────────────────────────────────────
# PATIENT ENDPOINTS
# ────────────────────────────────────────

@router.get("/mine", response_model=List[RecommendationOut])
def get_my_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Patient sees all recommendations sent to them"""
    if current_user.user_type != "patient":
        raise HTTPException(status_code=403, detail="Only patients can view their recommendations")

    Rec = _get_rec_model()
    recs = db.query(Rec).filter(Rec.patient_id == current_user.id).order_by(Rec.created_at.desc()).all()

    results = []
    for r in recs:
        out = RecommendationOut.from_orm(r)
        doctor = db.query(User).filter(User.id == r.doctor_id).first()
        out.doctor_name = doctor.name if doctor else "Unknown"
        results.append(out)
    return results


@router.post("/respond", response_model=ResponseOut)
def respond_to_recommendation(
    data: ResponseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Patient responds to a recommendation"""
    if current_user.user_type != "patient":
        raise HTTPException(status_code=403, detail="Only patients can respond")

    Rec = _get_rec_model()
    rec = db.query(Rec).filter(Rec.id == data.recommendation_id, Rec.patient_id == current_user.id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    Resp = _get_resp_model()
    resp = Resp(
        recommendation_id=data.recommendation_id,
        patient_id=current_user.id,
        response=data.response,
        response_status=data.response_status
    )
    db.add(resp)

    # Update recommendation status
    rec.status = data.response_status
    db.commit()
    db.refresh(resp)
    return ResponseOut.from_orm(resp)


@router.post("/checkin", response_model=CheckinOut)
def daily_checkin(
    data: CheckinCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Patient logs daily adherence or advice status"""
    if current_user.user_type != "patient":
        raise HTTPException(status_code=403, detail="Only patients can checkin")

    from app.models.models import RecommendationCheckin, DoctorRecommendation
    
    # Verify recommendation belongs to patient
    rec = db.query(DoctorRecommendation).filter(
        DoctorRecommendation.id == data.recommendation_id, 
        DoctorRecommendation.patient_id == current_user.id
    ).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    # Update recommendation status if it's a high-level status change
    if data.status in ["following", "not_following", "start_later"]:
        rec.status = data.status

    # Upsert daily checkin
    checkin = db.query(RecommendationCheckin).filter(
        RecommendationCheckin.recommendation_id == data.recommendation_id,
        RecommendationCheckin.checkin_date == data.checkin_date
    ).first()

    if checkin:
        checkin.status = data.status
    else:
        checkin = RecommendationCheckin(
            recommendation_id=data.recommendation_id,
            patient_id=current_user.id,
            checkin_date=data.checkin_date,
            status=data.status
        )
        db.add(checkin)

    db.commit()
    db.refresh(checkin)
    return CheckinOut.from_orm(checkin)


@router.get("/adherence/{patient_id}", response_model=AdherenceStats)
def get_patient_adherence(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor views adherence stats for a specific patient"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can view adherence")

    from app.models.models import DoctorRecommendation, RecommendationCheckin, User
    
    # Verify patient exists
    patient = db.query(User).filter(User.id == patient_id, User.user_type == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    recs = db.query(DoctorRecommendation).filter(DoctorRecommendation.patient_id == patient_id).all()
    total = len(recs)
    
    following = db.query(DoctorRecommendation).filter(
        DoctorRecommendation.patient_id == patient_id,
        DoctorRecommendation.status == "following"
    ).count()

    # Calculate percentage based on last 7 days checkins or overall status
    # Simple strategy: (following / total) * 100
    percentage = (following / total * 100) if total > 0 else 0.0

    last_checkin = db.query(RecommendationCheckin).filter(
        RecommendationCheckin.patient_id == patient_id
    ).order_by(RecommendationCheckin.created_at.desc()).first()

    return AdherenceStats(
        patient_id=patient_id,
        patient_name=patient.name or "Unknown",
        total_recommendations=total,
        following_count=following,
        adherence_percentage=round(percentage, 1),
        last_update=last_checkin.created_at if last_checkin else None
    )
