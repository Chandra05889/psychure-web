from app.db.session import SessionLocal
from app.models.models import User
import bcrypt

db = SessionLocal()
users = db.query(User).all()

for u in users:
    print(f"Updating password for {u.email} to 'password123'")
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw("password123".encode('utf-8'), salt)
    u.hashed_password = hashed.decode('utf-8')

db.commit()
print("Passwords updated successfully.")
