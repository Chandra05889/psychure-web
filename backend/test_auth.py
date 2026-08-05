import requests
import json

base_url = "http://127.0.0.1:8052/api/v1/auth"

# Step 1: Login to an existing user to get a token
response = requests.post(f"{base_url}/login", json={"email": "chennareddychandra88@gmail.com", "password": "password"})
print("Login Response (chennareddychandra88@gmail.com):", response.json())
