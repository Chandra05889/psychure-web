
import sys
import os

# Add the parent directory to sys.path to import app modules
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.db.session import SessionLocal
from app.models.models import Video

def check_videos():
    db = SessionLocal()
    try:
        videos = db.query(Video).all()
        print(f"Found {len(videos)} videos.")
        for v in videos:
            print(f"Title: {v.title}")
            print(f"Thumbnail URL: {v.thumbnail_url}")
            print(f"Video URL: {v.url}")
            print("-" * 20)
    finally:
        db.close()

if __name__ == "__main__":
    check_videos()
