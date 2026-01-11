#!/usr/bin/env python3
"""
Authentication system test script
"""

import requests
import json
import sys
import time

BASE_URL = "http://localhost:5000/api/auth"

def print_response(response, label):
    """Print formatted response"""
    print(f"\n{'='*60}")
    print(f"{label}")
    print(f"{'='*60}")
    print(f"Status: {response.status_code}")
    if response.status_code != 204:
        try:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
        except:
            print(f"Response: {response.text}")
    print()

def test_registration():
    """Test user registration"""
    print("Testing User Registration...")
    
    # Test 1: Valid registration
    data = {
        "email": f"test_{int(time.time())}@example.com",
        "username": f"testuser_{int(time.time())}",
        "password": "SecurePass123!",
        "is_admin": False
    }
    
    response = requests.post(f"{BASE_URL}/register", json=data)
    print_response(response, "Test 1: Valid Registration")
    
    if response.status_code == 201:
        user_data = response.json()
        return user_data.get('access_token'), user_data.get('refresh_token')
    
    return None, None

def test_login():
    """Test user login"""
    print("Testing User Login...")
    
    # Use existing test user
    data = {
        "email": "admin@melodio.com",
        "password": "admin123"
    }
    
    response = requests.post(f"{BASE_URL}/login", json=data)
    print_response(response, "Test 2: Valid Login")
    
    if response.status_code == 200:
        user_data = response.json()
        return user_data.get('access_token'), user_data.get('refresh_token')
    
    return None, None

def test_protected_endpoint(access_token):
    """Test protected endpoint"""
    print("Testing Protected Endpoint...")
    
    headers = {
        "Authorization": f"Bearer {access_token}"
    }
    
    # Test /me endpoint
    response = requests.get(f"{BASE_URL}/me", headers=headers)
    print_response(response, "Test 3: Protected Endpoint (/me)")
    
    # Test validate token
    response = requests.get(f"{BASE_URL}/validate-token", headers=headers)
    print_response(response, "Test 4: Token Validation")
    
    return response.status_code == 200

def test_token_refresh(refresh_token):
    """Test token refresh"""
    print("Testing Token Refresh...")
    
    headers = {
        "Authorization": f"Bearer {refresh_token}"
    }
    
    response = requests.post(f"{BASE_URL}/refresh", headers=headers)
    print_response(response, "Test 5: Token Refresh")
    
    if response.status_code == 200:
        return response.json().get('access_token')
    
    return None

def test_logout(access_token):
    """Test logout"""
    print("Testing Logout...")
    
    headers = {
        "Authorization": f"Bearer {access_token}"
    }
    
    response = requests.post(f"{BASE_URL}/logout", headers=headers)
    print_response(response, "Test 6: Logout")
    
    return response.status_code == 200

# In your test_auth.py - fix the password change test
def test_password_change():
    """Test password change - FIXED VERSION"""
    print("\n" + "="*60)
    print("Test 7: Password Change")
    print("="*60)
    
    # Use the ACTUAL password from registration
    data = {
        "current_password": TEST_PASSWORD,  # The password used in registration
        "new_password": "NewTest123!"  # Different but valid password
    }
    
    # Make sure to use a valid access token
    headers = {"Authorization": f"Bearer {ACCESS_TOKEN}"}
    
    response = requests.post(f"{BASE_URL}/change-password", 
                            json=data, 
                            headers=headers)
    
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code == 200:
        print("✅ Password change successful!")
        # Update the global password for subsequent tests
        global TEST_PASSWORD
        TEST_PASSWORD = "NewTest123!"
        return True
    else:
        print("❌ Password change failed")
        return False
def test_error_cases():
    """Test error cases"""
    print("Testing Error Cases...")
    
    # Test 1: Invalid login
    data = {
        "email": "nonexistent@example.com",
        "password": "wrongpassword"
    }
    
    response = requests.post(f"{BASE_URL}/login", json=data)
    print_response(response, "Error Test 1: Invalid Credentials")
    
    # Test 2: Weak password registration
    data = {
        "email": "test@example.com",
        "username": "testuser",
        "password": "123"  # Too weak
    }
    
    response = requests.post(f"{BASE_URL}/register", json=data)
    print_response(response, "Error Test 2: Weak Password")
    
    # Test 3: Invalid email format
    data = {
        "email": "invalid-email",
        "username": "testuser",
        "password": "SecurePass123!"
    }
    
    response = requests.post(f"{BASE_URL}/register", json=data)
    print_response(response, "Error Test 3: Invalid Email")
    
    # Test 4: Missing required fields
    data = {
        "email": "test@example.com"
        # Missing username and password
    }
    
    response = requests.post(f"{BASE_URL}/register", json=data)
    print_response(response, "Error Test 4: Missing Fields")

def run_all_tests():
    """Run all authentication tests"""
    print("🧪 Starting Authentication System Tests...")
    
    # Test registration
    access_token, refresh_token = test_registration()
    
    # If registration failed, try login with default user
    if not access_token:
        print("⚠️  Registration failed, trying with default admin user...")
        access_token, refresh_token = test_login()
    
    if not access_token:
        print("❌ All authentication tests failed!")
        return False
    
    # Test protected endpoints
    if not test_protected_endpoint(access_token):
        print("❌ Protected endpoint tests failed!")
        return False
    
    # Test token refresh
    new_access_token = test_token_refresh(refresh_token)
    if new_access_token:
        access_token = new_access_token
    
    # Test password change
    test_password_change(access_token)
    
    # Test logout
    if not test_logout(access_token):
        print("⚠️  Logout test failed or token already invalidated")
    
    # Test error cases
    test_error_cases()
    
    print("✅ All authentication tests completed!")
    return True

if __name__ == '__main__':
    success = run_all_tests()
    sys.exit(0 if success else 1)