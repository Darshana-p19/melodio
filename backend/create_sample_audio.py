#!/usr/bin/env python3
"""
Create sample audio files for testing streaming
"""

import os
import requests
from io import BytesIO

def download_sample_audio():
    """Download sample audio files for testing"""
    print("🎵 Downloading sample audio files...")
    
    # Create directories
    os.makedirs("sample_audio", exist_ok=True)
    os.makedirs("sample_podcasts", exist_ok=True)
    
    # Sample audio URLs (public domain or creative commons)
    sample_files = {
        "sample_audio/test_track.mp3": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        "sample_audio/test_speech.mp3": "https://www2.cs.uic.edu/~i101/SoundFiles/CantinaBand3.wav",
        "sample_podcasts/test_episode.mp3": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
    }
    
    for filepath, url in sample_files.items():
        if not os.path.exists(filepath):
            print(f"  Downloading {filepath}...")
            try:
                response = requests.get(url, timeout=30)
                if response.status_code == 200:
                    with open(filepath, 'wb') as f:
                        f.write(response.content)
                    print(f"    ✅ Downloaded")
                else:
                    print(f"    ❌ Failed: {response.status_code}")
            except Exception as e:
                print(f"    ❌ Error: {e}")
        else:
            print(f"  ✓ {filepath} already exists")
    
    print("\n✅ Sample audio files ready")
    print("Files saved in:")
    print("  - sample_audio/ (for music tracks)")
    print("  - sample_podcasts/ (for podcast episodes)")

def create_test_tracks_in_db():
    """Create database entries for sample audio files"""
    print("\n📝 Creating test tracks in database...")
    
    try:
        from app import create_app, db
        from models import Track, Podcast, PodcastEpisode
        
        app = create_app()
        
        with app.app_context():
            # Check if sample tracks already exist
            existing = Track.query.filter(Track.title.like('Sample Track%')).first()
            
            if not existing:
                # Create sample track
                track = Track(
                    title="Sample Track 1",
                    artist="Test Artist",
                    album="Test Album",
                    genre="Test",
                    duration=180,
                    audio_url="/sample_audio/test_track.mp3",  # Local file path
                    cover_image="https://picsum.photos/300/300?random=music",
                    play_count=0,
                    likes=0
                )
                db.session.add(track)
                
                # Create another sample track
                track2 = Track(
                    title="Sample Speech",
                    artist="Various",
                    album="Test Sounds",
                    genre="Speech",
                    duration=60,
                    audio_url="/sample_audio/test_speech.mp3",
                    cover_image="https://picsum.photos/300/300?random=speech",
                    play_count=0,
                    likes=0
                )
                db.session.add(track2)
                
                # Create sample podcast
                podcast = Podcast(
                    title="Sample Podcast",
                    author="Test Host",
                    description="A sample podcast for testing",
                    cover_image="https://picsum.photos/300/300?random=podcast",
                    category="Technology",
                    total_episodes=1
                )
                db.session.add(podcast)
                db.session.flush()
                
                # Create podcast episode
                episode = PodcastEpisode(
                    podcast_id=podcast.id,
                    title="Sample Episode",
                    description="Test podcast episode",
                    duration=240,
                    audio_url="/sample_podcasts/test_episode.mp3",
                    episode_number=1
                )
                db.session.add(episode)
                
                db.session.commit()
                print("✅ Created sample tracks and podcast in database")
            else:
                print("✅ Sample tracks already exist in database")
                
    except Exception as e:
        print(f"❌ Error creating test data: {e}")

def main():
    """Main function"""
    print("🔧 Setting up Sample Audio for Streaming Tests")
    print("=" * 60)
    
    download_sample_audio()
    create_test_tracks_in_db()
    
    print("\n" + "=" * 60)
    print("🎉 Setup Complete!")
    print("\nTo test streaming:")
    print("1. Start server: python app.py")
    print("2. Visit: http://localhost:5000/api/music/tracks")
    print("3. Stream a track: http://localhost:5000/api/music/stream/1")
    print("4. Test in browser: Open the stream URL in a new tab")

if __name__ == '__main__':
    main()