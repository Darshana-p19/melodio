# backend/test_playlist_api.py
import requests
import json

BASE_URL = 'http://localhost:5000/api/playlist'

def test_endpoints():
    # First, login to get token
    print("1. Logging in...")
    login_response = requests.post('http://localhost:5000/api/auth/login', 
        json={'username': 'testuser', 'password': 'password123'}
    )
    
    if login_response.status_code != 200:
        print("Need to create test user first!")
        return
    
    token = login_response.json()['access_token']
    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }
    
    print(f"Token: {token[:50]}...")
    
    # Test creating a playlist
    print("\n2. Creating playlist...")
    create_data = {
        'name': 'My Test Playlist',
        'description': 'Test playlist for API',
        'is_public': True
    }
    
    create_response = requests.post(f'{BASE_URL}/playlists', 
        json=create_data, 
        headers=headers
    )
    
    if create_response.status_code == 201:
        playlist = create_response.json()['playlist']
        playlist_id = playlist['id']
        print(f"Created playlist ID: {playlist_id}")
    else:
        print(f"Failed to create playlist: {create_response.status_code}")
        print(create_response.text)
        return
    
    # Test getting all playlists
    print("\n3. Getting all playlists...")
    list_response = requests.get(f'{BASE_URL}/playlists', headers=headers)
    if list_response.status_code == 200:
        playlists = list_response.json()['playlists']
        print(f"Got {len(playlists)} playlists")
    else:
        print(f"Failed to get playlists: {list_response.status_code}")
    
    # Test getting single playlist
    print(f"\n4. Getting playlist {playlist_id}...")
    get_response = requests.get(f'{BASE_URL}/playlists/{playlist_id}', headers=headers)
    if get_response.status_code == 200:
        playlist = get_response.json()['playlist']
        print(f"Got playlist: {playlist['name']}")
    else:
        print(f"Failed to get playlist: {get_response.status_code}")
    
    # Test updating playlist
    print(f"\n5. Updating playlist {playlist_id}...")
    update_data = {
        'name': 'Updated Playlist Name',
        'description': 'Updated description'
    }
    update_response = requests.put(f'{BASE_URL}/playlists/{playlist_id}', 
        json=update_data, 
        headers=headers
    )
    
    if update_response.status_code == 200:
        print("Playlist updated successfully")
    else:
        print(f"Failed to update playlist: {update_response.status_code}")
        print(update_response.text)
    
    print("\n✅ All tests completed!")

if __name__ == '__main__':
    test_endpoints()