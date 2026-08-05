import sys
import os
from sqlalchemy import text
from app.db.session import engine

try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE videos ADD COLUMN patient_id INT NULL;"))
        conn.execute(text("ALTER TABLE videos ADD COLUMN category VARCHAR(100) NULL;"))
        conn.execute(text("ALTER TABLE videos ADD CONSTRAINT fk_video_patient FOREIGN KEY (patient_id) REFERENCES users(id);"))
        conn.commit()
    print("Columns added successfully!")
except Exception as e:
    print(f"Error: {e}")
