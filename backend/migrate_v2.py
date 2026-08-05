import pymysql
from app.core.config import settings
from urllib.parse import urlparse

def run_migration():
    # Parse the DATABASE_URL
    # mysql+pymysql://root:root@127.0.0.1/physioclinic
    url = settings.DATABASE_URL
    if url.startswith("mysql+pymysql://"):
        url = url.replace("mysql+pymysql://", "")
    
    auth_part, host_part = url.split("@")
    user, password = auth_part.split(":")
    
    if "/" in host_part:
        host, db_name = host_part.split("/")
    else:
        host = host_part
        db_name = "physioclinic"

    print(f"Connecting to MySQL: {host}, DB: {db_name}")
    
    conn = pymysql.connect(
        host=host,
        user=user,
        password=password,
        database=db_name,
        cursorclass=pymysql.cursors.DictCursor
    )
    
    try:
        with conn.cursor() as cursor:
            # 1. Add specialization column to users if not exists
            cursor.execute("SHOW COLUMNS FROM users LIKE 'specialization'")
            if not cursor.fetchone():
                print("Adding specialization column to users...")
                cursor.execute("ALTER TABLE users ADD COLUMN specialization VARCHAR(255) NULL")
            
            # 2. Create medication_logs table if not exists
            print("Creating medication_logs table if not exists...")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS medication_logs (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    patient_id INT NOT NULL,
                    medication_id INT NOT NULL,
                    taken_status BOOLEAN DEFAULT FALSE,
                    taken_time TIMESTAMP NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    CONSTRAINT fk_ml_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
                    CONSTRAINT fk_ml_medication FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
                )
            """)
            
            conn.commit()
            print("Migration complete!")
    finally:
        conn.close()

if __name__ == "__main__":
    run_migration()
