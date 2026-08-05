import requests

base_url = "http://127.0.0.1:8052/api/v1"
auth_res = requests.post(f"{base_url}/auth/login", json={"email": "chennareddychandra88@gmail.com", "password": "password123"})
print(auth_res.json())
token = auth_res.json().get("access_token")
if token:
    headers = {"Authorization": f"Bearer {token}"}
    res = requests.get(f"{base_url}/users/patients/all", headers=headers)
    print("Patients:", res.json())
