from app.db.session import engine
from sqlalchemy import text

def migrate():
    with engine.connect() as conn:
        try:
            print("Updating assigned_tests table...")
            # Using multiple executes for compatibility and clarity
            try:
                conn.execute(text("ALTER TABLE assigned_tests ADD COLUMN test_type VARCHAR(255)"))
            except Exception as e:
                print(f"Skipping test_type: {e}")
            
            try:
                conn.execute(text("ALTER TABLE assigned_tests ADD COLUMN status VARCHAR(50) DEFAULT 'pending'"))
            except Exception as e:
                print(f"Skipping status: {e}")
                
            conn.commit()
            print("Successfully updated assigned_tests table.")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    migrate()
