import pymysql

configs = [
    ("127.0.0.1", "root", "", 3306),
    ("127.0.0.1", "root", "root", 3306),
    ("localhost", "root", "", 3306),
    ("localhost", "root", "root", 3306)
]

for host, user, pwd, port in configs:
    try:
        conn = pymysql.connect(host=host, user=user, password=pwd, port=port, database='physioclinic')
        print(f"SUCCESS: {host}, {user}, '{pwd}', {port}")
        conn.close()
        break
    except Exception as e:
        print(f"FAILED: {host}, {user}, '{pwd}', {port} - Error: {e}")
