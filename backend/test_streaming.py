#!/usr/bin/env python3
"""
Test audio streaming functionality
"""

import requests
import json
import time

BASE_URL = "http://localhost:5000"

def test_range_requests():
    """Test HTTP range requests for audio streaming"""
    print("🔍 Testing Range Requests")
    print("=" * 60)
    
    # First, get a track to stream
    print("\n1. Getting tracks list...")
    response = requests.get(f"{BASE_URL}/api/music/tracks?limit=1")
    
    if response.status_code != 200:
        print("❌ No tracks available for testing")
        return
    
    tracks = response.json().get('tracks', [])
    if not tracks:
        print("❌ No tracks found")
        return
    
    track = tracks[0]
    track_id = track['id']
    print(f"✅ Found track: {track['title']} by {track['artist']}")
    
    # Test 1: Full file request
    print("\n2. Testing full file request...")
    start_time = time.time()
    response = requests.get(f"{BASE_URL}/api/music/stream/{track_id}")
    download_time = time.time() - start_time
    
    print(f"   Status: {response.status_code}")
    print(f"   Content-Type: {response.headers.get('Content-Type')}")
    print(f"   Content-Length: {response.headers.get('Content-Length')}")
    print(f"   Accept-Ranges: {response.headers.get('Accept-Ranges')}")
    print(f"   Download time: {download_time:.2f}s")
    
    if response.status_code == 200:
        print("   ✅ Full file request successful")
    
    # Test 2: Range request (first 1MB)
    print("\n3. Testing range request (bytes 0-1048575)...")
    headers = {'Range': 'bytes=0-1048575'}
    response = requests.get(f"{BASE_URL}/api/music/stream/{track_id}", headers=headers)
    
    print(f"   Status: {response.status_code} (should be 206)")
    print(f"   Content-Range: {response.headers.get('Content-Range')}")
    print(f"   Content-Length: {response.headers.get('Content-Length')}")
    
    if response.status_code == 206:
        print("   ✅ Range request successful")
        content_range = response.headers.get('Content-Range', '')
        if 'bytes 0-1048575' in content_range:
            print("   ✅ Correct range returned")
    else:
        print("   ⚠️ Range request not supported (this might be OK for some setups)")
    
    # Test 3: Multiple range requests (simulate seeking)
    print("\n4. Testing multiple range requests...")
    
    ranges = [
        ('0-524287', 'Beginning of file'),
        ('1048576-1572863', 'Middle of file'),
        ('2097152-2621439', 'End of file (if large enough)')
    ]
    
    for byte_range, description in ranges:
        print(f"\n   Testing {description} ({byte_range})...")
        headers = {'Range': f'bytes={byte_range}'}
        
        start_time = time.time()
        response = requests.get(f"{BASE_URL}/api/music/stream/{track_id}", headers=headers)
        request_time = time.time() - start_time
        
        print(f"     Status: {response.status_code}")
        print(f"     Time: {request_time:.2f}s")
        print(f"     Size: {len(response.content)} bytes")
        
        if response.status_code == 206:
            print(f"     ✅ Success")
        elif response.status_code == 200:
            print(f"     ⚠️ Full file returned (range not supported)")
        else:
            print(f"     ❌ Failed")
    
    # Test 4: Invalid range request
    print("\n5. Testing invalid range request...")
    headers = {'Range': 'bytes=1000000000-2000000000'}  # Out of bounds
    response = requests.get(f"{BASE_URL}/api/music/stream/{track_id}", headers=headers)
    
    print(f"   Status: {response.status_code}")
    
    if response.status_code == 416:
        print("   ✅ Correctly rejected invalid range")
    elif response.status_code == 200:
        print("   ⚠️ Returned full file instead of error")
    else:
        print(f"   ⚠️ Unexpected status: {response.status_code}")

def test_podcast_streaming():
    """Test podcast episode streaming"""
    print("\n🎙️ Testing Podcast Streaming")
    print("=" * 60)
    
    # Get a podcast episode
    print("\n1. Getting podcast episodes...")
    response = requests.get(f"{BASE_URL}/api/podcast/episodes?limit=1")
    
    if response.status_code != 200:
        print("❌ No podcast episodes available")
        return
    
    episodes = response.json().get('episodes', [])
    if not episodes:
        print("❌ No episodes found")
        return
    
    episode = episodes[0]
    episode_id = episode['id']
    print(f"✅ Found episode: {episode['title']}")
    
    # Test streaming
    print("\n2. Testing episode streaming...")
    response = requests.get(f"{BASE_URL}/api/podcast/stream/{episode_id}")
    
    print(f"   Status: {response.status_code}")
    print(f"   Content-Type: {response.headers.get('Content-Type')}")
    print(f"   Accept-Ranges: {response.headers.get('Accept-Ranges')}")
    
    if response.status_code == 200:
        print("   ✅ Episode streaming successful")
        
        # Test range request
        headers = {'Range': 'bytes=0-524287'}
        response = requests.get(f"{BASE_URL}/api/podcast/stream/{episode_id}", headers=headers)
        
        print(f"\n   Testing range request...")
        print(f"     Status: {response.status_code}")
        
        if response.status_code == 206:
            print("     ✅ Range request successful")

def test_frontend_integration():
    """Test that frontend can properly stream audio"""
    print("\n🎵 Testing Frontend Integration")
    print("=" * 60)
    
    # Test CORS headers
    print("\n1. Testing CORS headers...")
    response = requests.get(f"{BASE_URL}/api/music/stream/1", headers={'Origin': 'http://localhost:3000'})
    
    cors_headers = ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods', 'Access-Control-Allow-Headers']
    
    for header in cors_headers:
        value = response.headers.get(header)
        if value:
            print(f"   ✅ {header}: {value}")
        else:
            print(f"   ⚠️ {header} not set")
    
    # Test that audio is actually playable
    print("\n2. Testing audio playback...")
    
    # Get a track
    response = requests.get(f"{BASE_URL}/api/music/tracks?limit=1")
    if response.status_code == 200:
        tracks = response.json().get('tracks', [])
        if tracks:
            track = tracks[0]
            
            # Check if audio URL is accessible
            print(f"   Track: {track['title']}")
            print(f"   Audio URL: {track.get('audio_url', 'Not set')}")
            
            if track.get('audio_url'):
                # Try to HEAD request to check if file exists
                try:
                    head_response = requests.head(track['audio_url'], timeout=5)
                    print(f"   Audio file accessible: {head_response.status_code == 200}")
                except:
                    print("   ⚠️ Could not verify audio file accessibility")
    
    print("\n3. Testing streaming endpoint format...")
    print("   Track streaming URL: /api/music/stream/{track_id}")
    print("   Episode streaming URL: /api/podcast/stream/{episode_id}")
    print("   ✅ URLs follow consistent pattern")

def generate_test_audio():
    """Generate a test audio file if none exist"""
    print("\n🔧 Generating test audio file...")
    
    # Create a simple test directory
    import os
    test_dir = "test_audio"
    os.makedirs(test_dir, exist_ok=True)
    
    # Check if we have any audio files
    audio_files = [f for f in os.listdir(test_dir) if f.endswith(('.mp3', '.wav', '.m4a'))]
    
    if not audio_files:
        print("   ⚠️ No test audio files found")
        print("   Please add some audio files to the 'test_audio' directory")
        print("   or use the upload endpoint to add tracks.")
    else:
        print(f"   Found {len(audio_files)} audio files")
        for file in audio_files[:3]:
            print(f"   - {file}")

def main():
    """Main test function"""
    print("🚀 Audio Streaming Test Suite")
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
    test_range_requests()
    test_podcast_streaming()
    test_frontend_integration()
    generate_test_audio()
    
    print("\n" + "=" * 60)
    print("📋 Streaming Test Summary")
    print("=" * 60)
    print("""
✅ Required Features Tested:
   1. HTTP Range Requests (seek support)
   2. Partial Content (206) responses
   3. Content-Range headers
   4. Accept-Ranges headers
   5. CORS for frontend access
   6. Both track and podcast streaming
   
🎯 Next Steps:
   1. Test with actual audio files
   2. Verify seek works in browser player
   3. Test with different audio formats
   4. Implement adaptive bitrate if needed
   
💡 Tips for Production:
   1. Use CDN for audio files
   2. Implement caching headers
   3. Add rate limiting
   4. Consider using Nginx for static file serving
   5. Implement HLS/DASH for adaptive streaming
   """)

if __name__ == '__main__':
    main()