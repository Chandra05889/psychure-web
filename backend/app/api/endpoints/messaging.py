from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.db.session import get_db
from app.models.models import User, PatientDoctor, DoctorMessage, PatientReply, CounsellingSession
from app.api.deps import get_current_user
from pydantic import BaseModel

router = APIRouter()


# ══════════════════════════════════════════
# Pydantic schemas
# ══════════════════════════════════════════

class MessageCreate(BaseModel):
    patient_id: int
    title: Optional[str] = None
    message: str
    message_type: str = "general"  # suggestion|counselling|advice|motivation|followup|resource


class MessageOut(BaseModel):
    id: int
    doctor_id: int
    patient_id: int
    title: Optional[str]
    message: str
    message_type: str
    is_read: bool
    status: str = "pending"
    created_at: datetime
    doctor_name: Optional[str] = None
    patient_name: Optional[str] = None
    reply_count: int = 0
    latest_reply: Optional[str] = None
    latest_reply_status: Optional[str] = None

    class Config:
        from_attributes = True


class ReplyCreate(BaseModel):
    message_id: int
    reply: str
    reply_status: str = "replied"  # replied|accepted|rejected|need_help|completed


class ReplyOut(BaseModel):
    id: int
    message_id: int
    patient_id: int
    reply: str
    reply_status: str
    created_at: datetime
    patient_name: Optional[str] = None

    class Config:
        from_attributes = True


class SessionCreate(BaseModel):
    patient_id: int
    session_title: str
    meeting_link: Optional[str] = None
    scheduled_time: Optional[str] = None  # ISO string "2026-05-15T10:00:00"
    notes: Optional[str] = None


class SessionOut(BaseModel):
    id: int
    doctor_id: int
    patient_id: int
    session_title: str
    meeting_link: Optional[str]
    scheduled_time: Optional[datetime]
    session_status: str
    notes: Optional[str]
    created_at: datetime
    doctor_name: Optional[str] = None
    patient_name: Optional[str] = None

    class Config:
        from_attributes = True


# ══════════════════════════════════════════
# Helper
# ══════════════════════════════════════════

def _message_to_out(msg: DoctorMessage, db: Session) -> MessageOut:
    replies = msg.replies or []
    latest = replies[-1] if replies else None
    return MessageOut(
        id=msg.id,
        doctor_id=msg.doctor_id,
        patient_id=msg.patient_id,
        title=msg.title,
        message=msg.message,
        message_type=msg.message_type,
        is_read=msg.is_read,
        status=getattr(msg, "status", "pending"),
        created_at=msg.created_at,
        doctor_name=msg.doctor.name if msg.doctor else None,
        patient_name=msg.patient.name if msg.patient else None,
        reply_count=len(replies),
        latest_reply=latest.reply if latest else None,
        latest_reply_status=latest.reply_status if latest else None,
    )


# ══════════════════════════════════════════
# DOCTOR — Send & View Messages
# ══════════════════════════════════════════

@router.post("/send", response_model=MessageOut)
def send_message(
    data: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor sends a message/suggestion to a patient"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can send messages")

    patient = db.query(User).filter(User.id == data.patient_id, User.user_type == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    msg = DoctorMessage(
        doctor_id=current_user.id,
        patient_id=data.patient_id,
        title=data.title,
        message=data.message,
        message_type=data.message_type,
        status="pending"
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return _message_to_out(msg, db)


@router.get("/sent", response_model=List[MessageOut])
def get_sent_messages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor views all messages they sent"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can view sent messages")

    msgs = db.query(DoctorMessage).filter(
        DoctorMessage.doctor_id == current_user.id
    ).order_by(DoctorMessage.created_at.desc()).all()
    return [_message_to_out(m, db) for m in msgs]


@router.put("/{msg_id}/approve", response_model=MessageOut)
def approve_message(
    msg_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor approves/marks message as handled"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can approve messages")

    msg = db.query(DoctorMessage).filter(DoctorMessage.id == msg_id, DoctorMessage.doctor_id == current_user.id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    msg.status = "approved"
    msg.is_read = True
    db.commit()
    db.refresh(msg)
    return _message_to_out(msg, db)


@router.delete("/{msg_id}")
def delete_message(
    msg_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor deletes a message"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can delete messages")

    msg = db.query(DoctorMessage).filter(DoctorMessage.id == msg_id, DoctorMessage.doctor_id == current_user.id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    db.delete(msg)
    db.commit()
    return {"message": "Message deleted successfully", "success": True}


@router.get("/patient/{patient_id}/thread", response_model=List[MessageOut])
def get_thread_for_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    """Doctor views full thread with a specific patient"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Doctors only")

    msgs = db.query(DoctorMessage).filter(
        DoctorMessage.doctor_id == current_user.id,
        DoctorMessage.patient_id == patient_id
    ).order_by(DoctorMessage.created_at.desc()).all()
    return [_message_to_out(m, db) for m in msgs]


# ══════════════════════════════════════════
# PATIENT — Inbox & Reply
# ══════════════════════════════════════════

@router.get("/inbox", response_model=List[MessageOut])
def get_inbox(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Patient sees all messages from their doctor"""
    if current_user.user_type != "patient":
        raise HTTPException(status_code=403, detail="Only patients can view inbox")

    msgs = db.query(DoctorMessage).filter(
        DoctorMessage.patient_id == current_user.id
    ).order_by(DoctorMessage.created_at.desc()).all()

    # Mark all as read
    for m in msgs:
        if not m.is_read:
            m.is_read = True
    db.commit()

    return [_message_to_out(m, db) for m in msgs]


@router.post("/reply", response_model=ReplyOut)
def reply_to_message(
    data: ReplyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Patient replies to a doctor message"""
    if current_user.user_type != "patient":
        raise HTTPException(status_code=403, detail="Only patients can reply")

    msg = db.query(DoctorMessage).filter(
        DoctorMessage.id == data.message_id,
        DoctorMessage.patient_id == current_user.id
    ).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    reply = PatientReply(
        message_id=data.message_id,
        patient_id=current_user.id,
        reply=data.reply,
        reply_status=data.reply_status,
    )
    db.add(reply)
    db.commit()
    db.refresh(reply)
    return ReplyOut(
        id=reply.id,
        message_id=reply.message_id,
        patient_id=reply.patient_id,
        reply=reply.reply,
        reply_status=reply.reply_status,
        created_at=reply.created_at,
        patient_name=current_user.name,
    )


@router.get("/message/{message_id}/replies", response_model=List[ReplyOut])
def get_replies(
    message_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all replies for a message (doctor or patient can view)"""
    msg = db.query(DoctorMessage).filter(DoctorMessage.id == message_id).first()
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    replies = db.query(PatientReply).filter(
        PatientReply.message_id == message_id
    ).order_by(PatientReply.created_at.asc()).all()

    return [ReplyOut(
        id=r.id, message_id=r.message_id, patient_id=r.patient_id,
        reply=r.reply, reply_status=r.reply_status, created_at=r.created_at,
        patient_name=r.patient.name if r.patient else None
    ) for r in replies]


# ══════════════════════════════════════════
# COUNSELLING SESSIONS
# ══════════════════════════════════════════

@router.post("/sessions/schedule", response_model=SessionOut)
def schedule_session(
    data: SessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Doctor schedules a counselling session"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can schedule sessions")

    scheduled_dt = None
    if data.scheduled_time:
        try:
            scheduled_dt = datetime.fromisoformat(data.scheduled_time)
        except ValueError:
            pass

    session = CounsellingSession(
        doctor_id=current_user.id,
        patient_id=data.patient_id,
        session_title=data.session_title,
        meeting_link=data.meeting_link,
        scheduled_time=scheduled_dt,
        notes=data.notes,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    return SessionOut(
        id=session.id, doctor_id=session.doctor_id, patient_id=session.patient_id,
        session_title=session.session_title, meeting_link=session.meeting_link,
        scheduled_time=session.scheduled_time, session_status=session.session_status,
        notes=session.notes, created_at=session.created_at,
        doctor_name=current_user.name,
        patient_name=session.patient.name if session.patient else None,
    )


@router.get("/sessions/mine", response_model=List[SessionOut])
def get_my_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Patient views their scheduled counselling sessions"""
    if current_user.user_type == "patient":
        sessions = db.query(CounsellingSession).filter(
            CounsellingSession.patient_id == current_user.id
        ).order_by(CounsellingSession.scheduled_time.desc()).all()
    else:
        sessions = db.query(CounsellingSession).filter(
            CounsellingSession.doctor_id == current_user.id
        ).order_by(CounsellingSession.scheduled_time.desc()).all()

    result = []
    for s in sessions:
        result.append(SessionOut(
            id=s.id, doctor_id=s.doctor_id, patient_id=s.patient_id,
            session_title=s.session_title, meeting_link=s.meeting_link,
            scheduled_time=s.scheduled_time, session_status=s.session_status,
            notes=s.notes, created_at=s.created_at,
            doctor_name=s.doctor.name if s.doctor else None,
            patient_name=s.patient.name if s.patient else None,
        ))
    return result


@router.put("/sessions/{session_id}/status")
def update_session_status(
    session_id: int,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update counselling session status"""
    session = db.query(CounsellingSession).filter(CounsellingSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session.session_status = status
    db.commit()
    return {"message": f"Session status updated to {status}"}


# ══════════════════════════════════════════
# EXAMINER / ADMIN — All messages monitor
# ══════════════════════════════════════════

@router.get("/examiner/all-messages")
def examiner_all_messages(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Examiner views all doctor-patient messages (doctor role required)"""
    if current_user.user_type not in ("doctor", "examiner"):
        raise HTTPException(status_code=403, detail="Access denied")

    msgs = db.query(DoctorMessage).order_by(DoctorMessage.created_at.desc()).limit(100).all()
    return [_message_to_out(m, db) for m in msgs]


@router.get("/examiner/all-sessions")
def examiner_all_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Examiner views all counselling sessions"""
    if current_user.user_type not in ("doctor", "examiner"):
        raise HTTPException(status_code=403, detail="Access denied")

    sessions = db.query(CounsellingSession).order_by(
        CounsellingSession.scheduled_time.desc()
    ).all()
    result = []
    for s in sessions:
        result.append({
            "id": s.id, "session_title": s.session_title,
            "session_status": s.session_status,
            "doctor_name": s.doctor.name if s.doctor else None,
            "patient_name": s.patient.name if s.patient else None,
            "scheduled_time": str(s.scheduled_time) if s.scheduled_time else None,
            "meeting_link": s.meeting_link,
        })
    return result
