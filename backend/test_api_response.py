import requests
import json

url = "http://localhost:5000/api/auth/login"
data = {
    "email": "admin@example.com",
    "password": "admin123"
}

print("Testing login API response format...")
try:
    response = requests.post(url, json=data, timeout=10)
    print(f"Status Code: {response.status_code}")
    print(f"Headers: {dict(response.headers)}")
    
    if response.headers.get('Content-Type', '').startswith('application/json'):
        result = response.json()
        print("\nResponse JSON:")
        print(json.dumps(result, indent=2))
        
        # Check what fields exist
        print("\nAvailable fields:")
        for key in result.keys():
            print(f"  - {key}")
        
        if 'user' in result:
            print("\nUser object fields:")
            for key in result['user'].keys():
                print(f"  - {key}")
    else:
        print(f"\nResponse Text: {response.text}")
        
except Exception as e:
    print(f"Error: {e}")
