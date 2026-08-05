from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.db.session import get_db
from app.models.models import User, PatientDoctor, get_ist_now
from app.schemas.schemas import PatientDoctorResponse, PatientDoctorCreate, MessageResponse, UserResponse
from app.api.deps import get_current_user

router = APIRouter()


@router.post("/accept-patient/{patient_id}", response_model=MessageResponse)
@router.post("/accept/{patient_id}", response_model=MessageResponse)
def accept_patient(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Accept/assign an unassigned patient to the current doctor"""
    if current_user.user_type != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only doctors can accept patients"
        )

    patient = db.query(User).filter(
        User.id == patient_id,
        User.user_type == "patient"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    # Check if patient is already assigned to another doctor
    if patient.assigned_doctor_id and patient.assigned_doctor_id != current_user.id and patient.assignment_status == "ACTIVE":
        other_doctor = db.query(User).filter(User.id == patient.assigned_doctor_id).first()
        doctor_name = other_doctor.name if other_doctor else "another doctor"
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Patient is currently assigned to {doctor_name}"
        )

    # Assign patient to current doctor
    patient.assigned_doctor_id = current_user.id
    patient.assignment_status = "ACTIVE"
    patient.assigned_at = get_ist_now()
    patient.completed_at = None

    # Sync PatientDoctor relationship
    db.query(PatientDoctor).filter(PatientDoctor.patient_id == patient_id).delete()
    pd = PatientDoctor(
        patient_id=patient_id,
        doctor_id=current_user.id,
        relationship_type="primary",
        is_primary=True
    )
    db.add(pd)
    db.commit()

    return MessageResponse(message=f"Successfully accepted patient {patient.name}")


@router.post("/complete-treatment/{patient_id}", response_model=MessageResponse)
@router.post("/discharge-patient/{patient_id}", response_model=MessageResponse)
def complete_treatment(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Mark treatment as completed/discharged so patient becomes unassigned again"""
    if current_user.user_type != "doctor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only doctors can complete treatment"
        )

    patient = db.query(User).filter(
        User.id == patient_id,
        User.user_type == "patient"
    ).first()

    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Patient not found"
        )

    if patient.assigned_doctor_id != current_user.id or patient.assignment_status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied: You are not the assigned doctor for this patient"
        )

    patient.assignment_status = "COMPLETED"
    patient.assigned_doctor_id = None
    patient.completed_at = get_ist_now()

    db.query(PatientDoctor).filter(PatientDoctor.patient_id == patient_id).delete()
    db.commit()

    return MessageResponse(message=f"Treatment completed for patient {patient.name}. Patient is now unassigned.")


@router.post("/assign", response_model=MessageResponse)
def assign_doctor_to_patient(
    request: PatientDoctorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Assign a doctor to a patient"""
    if current_user.user_type != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can manage assignments")

    patient = db.query(User).filter(User.id == request.patient_id, User.user_type == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    if patient.assigned_doctor_id and patient.assigned_doctor_id != current_user.id and patient.assignment_status == "ACTIVE":
        raise HTTPException(status_code=400, detail="Patient is already assigned to another doctor")

    patient.assigned_doctor_id = current_user.id
    patient.assignment_status = "ACTIVE"
    patient.assigned_at = get_ist_now()
    db.commit()

    return MessageResponse(message="Doctor assigned successfully")


@router.get("/my-doctors", response_model=List[PatientDoctorResponse])
def get_my_doctors(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get assigned doctor for current patient"""
    if current_user.user_type != "patient":
        raise HTTPException(status_code=403, detail="Only patients can see their doctors")

    if not current_user.assigned_doctor_id or current_user.assignment_status != "ACTIVE":
        return []

    doctor = db.query(User).filter(User.id == current_user.assigned_doctor_id).first()
    if not doctor:
        return []

    return [
        PatientDoctorResponse(
            id=1,
            patient_id=current_user.id,
            doctor_id=doctor.id,
            relationship_type="primary",
            is_primary=True,
            created_at=current_user.assigned_at or get_ist_now(),
            doctor_name=doctor.name
        )
    ]


@router.get("/doctor/{patient_id}", response_model=UserResponse)
def get_patient_primary_doctor(
    patient_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get the primary doctor for a specific patient"""
    patient = db.query(User).filter(User.id == patient_id, User.user_type == "patient").first()
    if not patient or not patient.assigned_doctor_id or patient.assignment_status != "ACTIVE":
        raise HTTPException(status_code=404, detail="No primary doctor assigned")

    doctor = db.query(User).filter(User.id == patient.assigned_doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor
