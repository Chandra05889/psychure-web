import sqlite3

def sqlite_to_mysql(sqlite_file, mysql_file):
    conn = sqlite3.connect(sqlite_file)
    cursor = conn.cursor()
    
    with open(mysql_file, 'w') as f:
        f.write("SET FOREIGN_KEY_CHECKS=0;\n")
        
        # Get all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        for table_name in tables:
            table_name = table_name[0]
            if table_name == 'sqlite_sequence':
                continue
                
            f.write(f"\n-- Table: {table_name}\n")
            f.write(f"DROP TABLE IF EXISTS `{table_name}`;\n")
            
            # Get table schema
            cursor.execute(f"PRAGMA table_info(`{table_name}`);")
            columns = cursor.fetchall()
            
            create_stmt = f"CREATE TABLE `{table_name}` (\n"
            cols = []
            for col in columns:
                col_name = col[1]
                col_type = col[2]
                not_null = "NOT NULL" if col[3] else ""
                pk = "PRIMARY KEY" if col[5] else ""
                
                # Simple type mapping
                if "INTEGER" in col_type.upper():
                    mtype = "INT"
                    if pk: mtype += " AUTO_INCREMENT"
                elif "TEXT" in col_type.upper() or "STRING" in col_type.upper():
                    mtype = "TEXT"
                elif "DATETIME" in col_type.upper():
                    mtype = "DATETIME"
                elif "BOOLEAN" in col_type.upper():
                    mtype = "TINYINT(1)"
                else:
                    mtype = "VARCHAR(255)"
                
                cols.append(f"  `{col_name}` {mtype} {not_null} {pk}")
            
            create_stmt += ",\n".join(cols)
            create_stmt += "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n"
            f.write(create_stmt)
            
            # Get data
            cursor.execute(f"SELECT * FROM `{table_name}`;")
            rows = cursor.fetchall()
            
            for row in rows:
                values = []
                for val in row:
                    if val is None:
                        values.append("NULL")
                    elif isinstance(val, (int, float)):
                        values.append(str(val))
                    else:
                        escaped = str(val).replace("'", "''")
                        values.append(f"'{escaped}'")
                
                f.write(f"INSERT INTO `{table_name}` VALUES ({', '.join(values)});\n")
        
        f.write("\nSET FOREIGN_KEY_CHECKS=1;\n")
    
    conn.close()
    print(f"✅ Successfully exported {sqlite_file} to {mysql_file}")

if __name__ == "__main__":
    sqlite_to_mysql('physioclinic.db', 'physioclinic_import_me.sql')
