import requests
import json

base_url = 'http://127.0.0.1:8052/api/v1'

print("1. Testing Registration")
reg_data = {
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "user_type": "patient",
    "age": 30,
    "gender": "male",
    "location": "Test City",
    "contact_number": "1234567890"
}
try:
    r = requests.post(f"{base_url}/auth/register", json=reg_data)
    print("Status:", r.status_code)
    print("Response:", r.json())
except Exception as e:
    print("Error during registration:", e)

print("\n2. Testing Login")
try:
    log_data = {
        "email": "test@example.com",
        "password": "password123"
    }
    r = requests.post(f"{base_url}/auth/login", json=log_data)
    print("Status:", r.status_code)
    print("Response:", r.json())
except Exception as e:
    print("Error during login:", e)
