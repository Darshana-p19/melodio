#!/usr/bin/env python3
"""
Test music and podcast APIs
"""

import requests
import json
import time

BASE_URL = "http://localhost:5000"

def print_response(response, label):
    """Print formatted response"""
    print(f"\n{'='*60}")
    print(f"{label}")
    print(f"{'='*60}")
    print(f"Status: {response.status_code}")
    try:
        data = response.json()
        if 'success' in data and data['success']:
            print("✅ SUCCESS")
        else:
            print("❌ FAILED")
        print(f"Response: {json.dumps(data, indent=2)[:500]}...")
    except:
        print(f"Response: {response.text[:500]}...")

def test_music_endpoints():
    """Test music API endpoints"""
    print("\n🎵 Testing Music Endpoints")
    print("=" * 60)
    
    # 1. Get all tracks
    print("\n1. Getting all tracks...")
    response = requests.get(f"{BASE_URL}/api/music/tracks")
    print_response(response, "Get All Tracks")
    
    # 2. Search tracks
    print("\n2. Searching tracks...")
    response = requests.get(f"{BASE_URL}/api/music/tracks/search?q=lights")
    print_response(response, "Search Tracks")
    
    # 3. Get featured tracks
    print("\n3. Getting featured tracks...")
    response = requests.get(f"{BASE_URL}/api/music/tracks/featured?limit=3")
    print_response(response, "Featured Tracks")
    
    # 4. Get genres
    print("\n4. Getting genres...")
    response = requests.get(f"{BASE_URL}/api/music/genres")
    print_response(response, "Get Genres")
    
    # 5. Get artists
    print("\n5. Getting artists...")
    response = requests.get(f"{BASE_URL}/api/music/artists")
    print_response(response, "Get Artists")
    
    # 6. Get albums
    print("\n6. Getting albums...")
    response = requests.get(f"{BASE_URL}/api/music/albums")
    print_response(response, "Get Albums")
    
    # 7. Get single track (if tracks exist)
    if response.status_code == 200:
        data = response.json()
        if data.get('tracks') and len(data['tracks']) > 0:
            track_id = data['tracks'][0]['id']
            print(f"\n7. Getting track {track_id}...")
            response = requests.get(f"{BASE_URL}/api/music/tracks/{track_id}")
            print_response(response, f"Get Track {track_id}")

def test_podcast_endpoints():
    """Test podcast API endpoints"""
    print("\n🎙️ Testing Podcast Endpoints")
    print("=" * 60)
    
    # 1. Get all podcasts
    print("\n1. Getting all podcasts...")
    response = requests.get(f"{BASE_URL}/api/podcast/podcasts")
    print_response(response, "Get All Podcasts")
    
    # 2. Search podcasts
    print("\n2. Searching podcasts...")
    response = requests.get(f"{BASE_URL}/api/podcast/podcasts/search?q=tech")
    print_response(response, "Search Podcasts")
    
    # 3. Get featured podcasts
    print("\n3. Getting featured podcasts...")
    response = requests.get(f"{BASE_URL}/api/podcast/podcasts/featured?limit=2")
    print_response(response, "Featured Podcasts")
    
    # 4. Get categories
    print("\n4. Getting categories...")
    response = requests.get(f"{BASE_URL}/api/podcast/podcasts/categories")
    print_response(response, "Get Categories")
    
    # 5. Get episodes
    print("\n5. Getting episodes...")
    response = requests.get(f"{BASE_URL}/api/podcast/episodes")
    print_response(response, "Get Episodes")
    
    # 6. Get single podcast (if podcasts exist)
    if response.status_code == 200:
        data = response.json()
        if data.get('podcasts') and len(data['podcasts']) > 0:
            podcast_id = data['podcasts'][0]['id']
            print(f"\n6. Getting podcast {podcast_id}...")
            response = requests.get(f"{BASE_URL}/api/podcast/podcasts/{podcast_id}")
            print_response(response, f"Get Podcast {podcast_id}")

def test_with_auth():
    """Test endpoints that require authentication"""
    print("\n🔐 Testing Authenticated Endpoints")
    print("=" * 60)
    
    # First, login to get token
    print("\n1. Logging in...")
    login_data = {
        "email": "admin@melodio.com",
        "password": "admin123"
    }
    
    response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
    
    if response.status_code != 200:
        print("❌ Login failed. Skipping authenticated tests.")
        return None
    
    token_data = response.json()
    access_token = token_data.get('access_token')
    
    if not access_token:
        print("❌ No access token received.")
        return None
    
    headers = {"Authorization": f"Bearer {access_token}"}
    print("✅ Login successful")
    
    # Test recently played tracks
    print("\n2. Getting recently played tracks...")
    response = requests.get(f"{BASE_URL}/api/music/tracks/recent", headers=headers)
    print_response(response, "Recently Played Tracks")
    
    # Test recently played podcasts
    print("\n3. Getting recently played podcasts...")
    response = requests.get(f"{BASE_URL}/api/podcast/podcasts/recently-played", headers=headers)
    print_response(response, "Recently Played Podcasts")
    
    return headers

def test_external_apis():
    """Test integration with external APIs"""
    print("\n🌐 Testing External API Integrations")
    print("=" * 60)
    
    # Test MusicBrainz search
    print("\n1. Searching MusicBrainz...")
    try:
        response = requests.get(f"{BASE_URL}/api/music/musicbrainz/search?q=the+weeknd", timeout=10)
        print_response(response, "MusicBrainz Search")
    except:
        print("⚠️ MusicBrainz search timed out or failed")
    
    # Test PodcastIndex search (mock)
    print("\n2. Searching PodcastIndex...")
    response = requests.get(f"{BASE_URL}/api/podcast/podcastindex/search?q=technology")
    print_response(response, "PodcastIndex Search")

def main():
    """Main test function"""
    print("🚀 Testing Music & Podcast APIs")
    print("=" * 60)
    
    # Check if server is running
    try:
        response = requests.get(f"{BASE_URL}/health", timeout=5)
        if response.status_code != 200:
            print("❌ Server is not healthy")
            return
    except:
        print("❌ Server is not running!")
        print("Start server with: python app.py")
        return
    
    # Run tests
    test_music_endpoints()
    test_podcast_endpoints()
    headers = test_with_auth()
    test_external_apis()
    
    print("\n" + "=" * 60)
    print("✅ All tests completed!")

if __name__ == '__main__':
    main()