import os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app.db.session import SessionLocal
from app.models.models import User
from app.core.security import get_password_hash

db = SessionLocal()
for u in db.query(User).filter(User.user_type == 'doctor').all():
    u.password = get_password_hash("password123")
db.commit()
