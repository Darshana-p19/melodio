# backend/test_recently_played.py
import requests
import json
import time

BASE_URL = 'http://localhost:5000'
TOKEN = None

def login():
    global TOKEN
    print("1. Logging in...")
    response = requests.post(f'{BASE_URL}/api/auth/login', 
        json={'username': 'testuser', 'password': 'password123'}
    )
    
    if response.status_code == 200:
        TOKEN = response.json()['access_token']
        print(f"✅ Login successful. Token: {TOKEN[:50]}...")
    else:
        print(f"❌ Login failed: {response.status_code}")
        print(response.text)

def get_headers():
    return {
        'Authorization': f'Bearer {TOKEN}',
        'Content-Type': 'application/json'
    }

def test_track_playback():
    print("\n2. Testing track playback tracking...")
    
    # Track playback at 30 seconds
    data = {
        'track_id': 1,
        'progress': 30,
        'duration': 180,
        'completed': False
    }
    
    response = requests.post(
        f'{BASE_URL}/api/recently-played/track/played',
        json=data,
        headers=get_headers()
    )
    
    print(f"Track playback: {response.status_code}")
    print(f"Response: {response.json()}")

def test_get_recently_played():
    print("\n3. Testing get recently played...")
    
    response = requests.get(
        f'{BASE_URL}/api/recently-played/recent',
        headers=get_headers(),
        params={'limit': 5}
    )
    
    print(f"Get recently played: {response.status_code}")
    print(f"Response: {response.json()}")

def test_get_resumable():
    print("\n4. Testing get resumable items...")
    
    response = requests.get(
        f'{BASE_URL}/api/recently-played/resumable',
        headers=get_headers()
    )
    
    print(f"Get resumable: {response.status_code}")
    print(f"Response: {response.json()}")

def test_update_progress():
    print("\n5. Testing update progress...")
    
    data = {
        'item_id': 1,
        'type': 'track',
        'progress': 60,
        'duration': 180,
        'completed': False
    }
    
    response = requests.put(
        f'{BASE_URL}/api/recently-played/progress',
        json=data,
        headers=get_headers()
    )
    
    print(f"Update progress: {response.status_code}")
    print(f"Response: {response.json()}")

def test_continue_listening():
    print("\n6. Testing continue listening...")
    
    response = requests.get(
        f'{BASE_URL}/api/recently-played/continue',
        headers=get_headers()
    )
    
    print(f"Continue listening: {response.status_code}")
    print(f"Response: {response.json()}")

def main():
    print("=== Testing Recently Played API ===")
    
    # 1. Login
    login()
    
    if not TOKEN:
        print("❌ Cannot proceed without authentication")
        return
    
    # 2. Test track playback
    test_track_playback()
    
    # 3. Test get recently played
    test_get_recently_played()
    
    # 4. Test get resumable items
    test_get_resumable()
    
    # 5. Test update progress
    test_update_progress()
    
    # 6. Test continue listening
    test_continue_listening()
    
    print("\n=== Testing Complete ===")

if __name__ == '__main__':
    main()