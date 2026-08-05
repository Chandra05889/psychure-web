import sqlite3

def repair():
    db_path = "physioclinic.db"
    print(f"🔧 Repairing SQLite schema for {db_path}...")
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # 1. Update 'users' table
    users_columns = [
        ("fcm_token", "VARCHAR(255)"),
        ("profile_image", "VARCHAR(255)"),
        ("contact_number", "TEXT"),
        ("last_reset_date", "DATETIME"),
        ("user_timezone", "VARCHAR(100) DEFAULT 'Asia/Kolkata'")
    ]
    
    for col_name, col_type in users_columns:
        try:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {col_name} {col_type}")
            print(f"✅ Added column '{col_name}' to 'users'")
        except sqlite3.OperationalError:
            print(f"ℹ️ Column '{col_name}' already exists in 'users'")

    # 2. Update 'medications' table
    meds_columns = [
        ("notes", "TEXT"),
        ("taken_date", "DATETIME")
    ]
    for col_name, col_type in meds_columns:
        try:
            cursor.execute(f"ALTER TABLE medications ADD COLUMN {col_name} {col_type}")
            print(f"✅ Added column '{col_name}' to 'medications'")
        except sqlite3.OperationalError:
            print(f"ℹ️ Column '{col_name}' already exists in 'medications'")

    # 3. Update 'videos' table (if needed)
    # Check current schema
    cursor.execute("PRAGMA table_info(videos)")
    cols = [c[1] for c in cursor.fetchall()]
    if "uploaded_by" not in cols:
        try:
            cursor.execute("ALTER TABLE videos ADD COLUMN uploaded_by INTEGER")
            print("✅ Added 'uploaded_by' to 'videos'")
        except: pass
        
    conn.commit()
    conn.close()
    print("✨ Database schema is now synchronized with backend models!")

if __name__ == "__main__":
    repair()
