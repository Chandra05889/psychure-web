# Backend Architecture & Technology Audit Report

## 1. Executive Summary
This document outlines the software architecture, design patterns, technology stack, and component interactions of the **PhysioClinic Backend API** (Psychiatric & Physical Healthcare Platform).

---

## 2. Technology Stack & Framework Inventory
- **Framework**: FastAPI (`v0.109.0`) on Python `3.10+` / Uvicorn `0.27.0`
- **Database Engine**: MySQL (`8.0+`) / SQLite for local & isolated test execution
- **ORM & Data Access**: SQLAlchemy (`v2.0.44`) with Declarative Base models
- **Authentication**: JWT (JSON Web Tokens) via `python-jose` / PBKDF2 with SHA256 (`passlib`)
- **Background Scheduling**: APScheduler (`v3.10.1`) for daily medication reset jobs
- **Push Notifications**: Firebase Admin SDK (`v6.5.0`) for FCM push messaging
- **Machine Learning Engine**: Scikit-Learn (`v1.3.2`), SciPy (`v1.11.4`), NumPy, Joblib
- **Media & File Streaming**: Custom HTTP Byte-Range Streaming (`StreamingResponse`)

---

## 3. System Architecture Diagram

```mermaid
graph TD
    ClientWeb[React Web Frontend] -->|HTTPS / REST API| FastAPI[FastAPI Core Gateway :8052]
    ClientiOS[Swift iOS App] -->|HTTPS / REST API| FastAPI
    
    subgraph FastAPI Core
        CORS[CORS & Middleware] --> Security[JWT & RBAC Dependencies]
        Security --> Routers[14 Domain API Routers]
        Routers --> Services[Reminder / Firebase / ML Services]
    end
    
    Routers --> DB[(MySQL / SQLite Engine)]
    Services --> FCM[Firebase Push Notification]
    Routers --> Storage[Static Storage /uploaded_videos & /uploaded_profile_images]
```

---

## 4. Architectural Components Breakdown
1. **API Router Layer (`app/api/endpoints/`)**:
   Contains 14 specialized controllers enforcing route-level role-based authorization:
   - `auth.py`: Registration, Login, OTP verification, Password resets.
   - `users.py`: Profile maintenance, assigned patients, profile picture uploads.
   - `medications.py`: Prescription tracking, daily reset, compliance logs.
   - `test_results.py`: Clinical questionnaires (PHQ-9, GAD-7) assignment & submission.
   - `videos.py`: Educational video metadata & video streaming.
   - `messaging.py`: Doctor-patient messaging & counselling session scheduling.
   - `predictions.py`: ML recovery likelihood inference engine.
   - `notifications.py`: FCM registration & notification delivery logs.
   - `relationships.py`: Doctor-patient assignment & discharge lifecycles.
   - `dashboard.py`: Aggregated doctor & patient metrics.

2. **Database & ORM Layer (`app/db/session.py` & `app/models/models.py`)**:
   SQLAlchemy ORM managing 12 domain models with relational integrity:
   - `User`, `Medication`, `MedicationLog`, `TestResult`, `AssignedTest`, `EducationalVideo`, `Notification`, `CounsellingSession`, `DoctorPatient`, `DoctorMessage`, `PatientReply`, `VerificationCode`.

3. **Background Job Scheduler (`app/services/reminder_service.py`)**:
   APScheduler instance triggering daily medication reset routines at localized midnight (IST/UTC).

---

## 5. Security & Session Architecture
- Stateless JWT authentication via `Authorization: Bearer <token>`.
- Dual RBAC guard dependencies: `get_current_doctor` and `get_current_patient`.
- CORS policy configured via `CORSMiddleware`.
- Centralized exception handlers converting unhandled exceptions to standardized JSON errors (`500` / `400` / `401` / `403` / `404`).
