from fastapi import FastAPI, Request, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.openapi.utils import get_openapi
from pathlib import Path
import time
import socket

from app.core.config import settings
from app.db.session import engine, Base, SessionLocal
from app.api.endpoints import (
    auth, users, medications, test_results, videos, notifications, dashboard, predictions, reminders, relationships, recommendations, messaging, analytics
)
from app.services import reminder_service, firebase_service

# -------------------- FIREBASE --------------------
try:
    firebase_service.init_firebase()
except Exception as e:
    print(f"⚠️ [FIREBASE] Init warning: {e}")

# -------------------- APP INIT --------------------
app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="PhysioClinic Backend API",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# -------------------- STATIC MEDIA --------------------
@app.get("/profile-images/{filename}")
async def get_profile_image(filename: str):
    image_path = Path("uploaded_profile_images") / filename
    if not image_path.exists():
        raise HTTPException(status_code=404, detail="Image not found")
    return FileResponse(image_path, media_type="image/jpeg")

@app.head("/videos/{video_filename}")
@app.get("/videos/{video_filename}")
async def stream_video(video_filename: str, request: Request):
    video_path = Path("uploaded_videos") / video_filename
    if not video_path.exists():
        raise HTTPException(status_code=404, detail="Video not found")
    
    file_size = video_path.stat().st_size
    range_header = request.headers.get("range")

    if request.method == "HEAD":
        return Response(headers={
            "Accept-Ranges": "bytes",
            "Content-Length": str(file_size),
            "Content-Type": "video/mp4",
        })

    if not range_header:
        return FileResponse(video_path, media_type="video/mp4")

    range_match = range_header.replace("bytes=", "").split("-")
    start = int(range_match[0]) if range_match[0] else 0
    end = int(range_match[1]) if range_match[1] else file_size - 1
    chunk_size = end - start + 1

    def iterfile():
        with open(video_path, "rb") as video_file:
            video_file.seek(start)
            remaining = chunk_size
            while remaining:
                chunk = video_file.read(min(8192, remaining))
                if not chunk: break
                remaining -= len(chunk)
                yield chunk

    return StreamingResponse(
        iterfile(),
        status_code=206,
        headers={
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Length": str(chunk_size),
            "Content-Type": "video/mp4",
        },
    )

# -------------------- CORS & CLEAN PATHS --------------------
import re

@app.middleware("http")
async def clean_double_slashes_middleware(request: Request, call_next):
    path = request.scope.get("path", "")
    if "//" in path:
        cleaned_path = re.sub(r'/+', '/', path)
        request.scope["path"] = cleaned_path
    response = await call_next(request)
    return response

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Robust local development setting
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- HEALTH & HEARTBEAT --------------------
from sqlalchemy import text
@app.get("/health", tags=["System"])
def health_check():
    db_status = "unreachable"
    try:
        db = SessionLocal()
        db.execute(text("SELECT 1"))
        db_status = "connected"
        db.close()
    except Exception as e:
        db_status = f"error: {str(e)}"

        
    return {
        "status": "healthy" if db_status == "connected" else "degraded",
        "database": db_status,
        "version": settings.VERSION,
        "timestamp": time.time()
    }

@app.get("/heartbeat", tags=["System"])
def heartbeat():
    return {"status": "alive", "timestamp": time.time()}

# -------------------- CENTRAL ERROR HANDLING --------------------
from fastapi.responses import JSONResponse
import traceback

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all for any unhandled exception to ensure JSON response"""
    print(f"🔥 [CRITICAL ERROR] {type(exc).__name__}: {str(exc)}")
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "Internal Server Error",
            "detail": str(exc) if settings.DEBUG else "A server error occurred. Please try again later.",
            "type": type(exc).__name__
        }
    )

@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """Handle standard HTTP exceptions with consistent JSON format"""
    print(f"⚠️ [HTTP ERROR] {exc.status_code}: {exc.detail}")
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.detail,
            "detail": exc.detail
        }
    )

# -------------------- ROUTERS --------------------
app.include_router(auth.router, prefix=f"{settings.API_V1_PREFIX}/auth", tags=["Auth"])
app.include_router(users.router, prefix=f"{settings.API_V1_PREFIX}/users", tags=["Users"])
app.include_router(medications.router, prefix=f"{settings.API_V1_PREFIX}/medications", tags=["Medications"])
app.include_router(test_results.router, prefix=f"{settings.API_V1_PREFIX}/test-results", tags=["Tests"])
app.include_router(videos.router, prefix=f"{settings.API_V1_PREFIX}/videos", tags=["Videos"])
app.include_router(notifications.router, prefix=f"{settings.API_V1_PREFIX}/notifications", tags=["Notifications"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_PREFIX}/dashboard", tags=["Dashboard"])
app.include_router(dashboard.router, prefix=f"{settings.API_V1_PREFIX}/users/dashboard", tags=["Dashboard"])
app.include_router(reminders.router, prefix=f"{settings.API_V1_PREFIX}/reminders", tags=["Reminders"])
app.include_router(predictions.router, prefix=f"{settings.API_V1_PREFIX}/predictions", tags=["ML"])
app.include_router(relationships.router, prefix=f"{settings.API_V1_PREFIX}/relationships", tags=["Relationships"])
app.include_router(recommendations.router, prefix=f"{settings.API_V1_PREFIX}/recommendations", tags=["Recommendations"])
app.include_router(messaging.router, prefix=f"{settings.API_V1_PREFIX}/messaging", tags=["Messaging"])
app.include_router(analytics.router, prefix=f"{settings.API_V1_PREFIX}/analytics", tags=["Analytics"])

# -------------------- STARTUP / SHUTDOWN --------------------
@app.on_event("startup")
async def startup_event():
    hostname = socket.gethostname()
    local_ip = "Unknown"
    try:
        # Get actual local IP used for external communication
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        local_ip = s.getsockname()[0]
        s.close()
    except:
        try: local_ip = socket.gethostbyname(hostname)
        except: pass

        
    print(f"\n🚀 [STARTUP] {settings.PROJECT_NAME} v{settings.VERSION}")
    print(f"📡 [NETWORK] Hostname: {hostname}.local")
    print(f"📡 [NETWORK] Local IP: {local_ip}")
    print(f"📖 [DOCS] http://localhost:8052/docs\n")
    
    # 1. DB Initialization with Retry
    max_retries = 5
    for i in range(max_retries):
        try:
            print(f"🛢️ [DB] Connecting to Database (Attempt {i+1}/{max_retries})...")
            Base.metadata.create_all(bind=engine)
            print("✅ [DB] Database initialized successfully")

            break
        except Exception as e:
            if i == max_retries - 1:
                print(f"❌ [DB] FINAL FAILURE: {e}")
            else:
                print(f"⚠️ [DB] Warning: {e}. Retrying in 3s...")
                time.sleep(3)

    # 2. Scheduler
    try:
        reminder_service.start_scheduler()
        reminder_service.load_and_schedule_all()
        print("⏰ [SCHEDULER] Active")
    except Exception as e:
        print("⚠️ [SCHEDULER] Init failed:", e)

# -------------------- MAIN --------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8052, reload=True)
