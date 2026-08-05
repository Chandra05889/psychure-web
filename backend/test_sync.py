import requests
import json
import uuid

base_url = 'http://127.0.0.1:8052/api/v1'

def run_tests():
    print("Testing End-To-End Synchronization...")
    rand_id = str(uuid.uuid4())[:8]
    test_email = f"shared_user_{rand_id}@example.com"
    test_password = "SecurePassword123!"

    print(f"\n1. Register via iOS (API) - Email: {test_email}")
    reg_payload = {
        "name": f"Shared User {rand_id}",
        "age": 30,
        "gender": "male",
        "email": test_email,
        "location": "Shared City",
        "user_type": "patient",
        "contact_number": "1234567890",
        "password": test_password
    }
    r = requests.post(f"{base_url}/auth/register", json=reg_payload)
    print("iOS Register Response:", r.status_code, r.text)

    print("\n2. Verify in Web App (Login via API)")
    login_payload = {
        "email": test_email,
        "password": test_password
    }
    r2 = requests.post(f"{base_url}/auth/login", json=login_payload)
    print("Web Login Response:", r2.status_code)
    try:
        resp2 = r2.json()
        print("Web Login Success:", resp2.get("success", False))
        token = resp2.get("access_token")
    except:
        print("Failed parsing web login JSON")
        return

    print("\n3. Update Profile from Web App")
    headers = {"Authorization": f"Bearer {token}"}
    update_payload = {
        "name": f"Shared User {rand_id} (Updated by Web)"
    }
    r3 = requests.put(f"{base_url}/users/me", json=update_payload, headers=headers)
    print("Web Update Profile Response:", r3.status_code)

    print("\n4. Verify Update in iOS App (Fetch Profile API)")
    r4 = requests.get(f"{base_url}/users/me", headers=headers)
    print("iOS Fetch Profile Response:", r4.status_code)
    try:
        resp4 = r4.json()
        print("Updated Name:", resp4.get("name"))
    except:
        pass

if __name__ == "__main__":
    run_tests()
