import sys
import logging
from sqlalchemy import create_engine, MetaData, Table, select, text
from sqlalchemy.orm import sessionmaker
from app.db.session import Base
from app.models.models import User, Medication, TestResult, Video, Notification, Reminder, VerificationCode

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("DB_SYNC")

# Configuration
SQLITE_URL = "sqlite:///./physioclinic.db"
# XAMPP MySQL defaults - Connecting to the SERVER first to reset the DB
MYSQL_SERVER_URL = "mysql+pymysql://root:root@localhost/"
MYSQL_DB_URL = "mysql+pymysql://root:root@localhost/physioclinic"

def sync_databases():
    try:
        logger.info("🔗 Connecting to MySQL Server...")
        server_engine = create_engine(MYSQL_SERVER_URL)
        
        # 1. Force Reset MySQL Database (The "Proper" Way to clear corrupted engine metadata)
        logger.info("🛠️ Resetting MySQL database...")
        with server_engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
            conn.execute(text("DROP DATABASE IF EXISTS physioclinic;"))
            conn.execute(text("CREATE DATABASE physioclinic;"))
        
        # 2. Connect to the fresh database and create schema from Models
        logger.info("🛠️ Reconstructing MySQL schema from models...")
        db_engine = create_engine(MYSQL_DB_URL)
        Base.metadata.create_all(db_engine)
        logger.info("✅ MySQL schema recreated successfully.")

        # 3. Copy data from SQLite to MySQL
        logger.info("🔗 Connecting to SQLite...")
        sqlite_engine = create_engine(SQLITE_URL)
        sqlite_conn = sqlite_engine.connect()
        
        # List of tables to sync in order (respecting foreign keys)
        tables = ["users", "medications", "test_results", "videos", "notifications", "reminders", "verification_codes"]

        metadata = MetaData()
        metadata.reflect(bind=sqlite_engine)

        for table_name in tables:
            if table_name not in metadata.tables:
                logger.warning(f"⚠️ Table {table_name} not found in SQLite. Skipping data copy.")
                continue
                
            logger.info(f"📤 Syncing data for table: {table_name}")
            source_table = metadata.tables[table_name]
            
            # Fetch all rows from SQLite
            data = sqlite_conn.execute(source_table.select()).fetchall()
            
            if data:
                rows = [dict(row._mapping) for row in data]
                with db_engine.begin() as conn:
                    target_table = Table(table_name, MetaData(), autoload_with=db_engine)
                    conn.execute(target_table.insert(), rows)
                logger.info(f"✅ Copied {len(rows)} rows to {table_name}")
            else:
                logger.info(f"ℹ️ Table {table_name} is empty.")

        logger.info("\n✨ DATABASE SYNC COMPLETE! EVERYTHING IS NOW IN PROPER WAY! ✨")
        
    except Exception as e:
        logger.error(f"❌ Sync failed: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    sync_databases()
