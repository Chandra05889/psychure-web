from app.db.session import SessionLocal
import sqlalchemy

db = SessionLocal()
try:
    db.execute(sqlalchemy.text("ALTER TABLE test_results ADD COLUMN percentage FLOAT NULL;"))
    db.execute(sqlalchemy.text("ALTER TABLE test_results ADD COLUMN severity VARCHAR(50) NULL;"))
    db.execute(sqlalchemy.text("ALTER TABLE test_results ADD COLUMN answers TEXT NULL;"))
    db.commit()
    print("Database altered successfully.")
except Exception as e:
    print("Error altering db:", e)

