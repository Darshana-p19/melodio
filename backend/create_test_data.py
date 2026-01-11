#!/usr/bin/env python3
"""
Create test data for music and podcasts
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from models import Track, Podcast, PodcastEpisode
from datetime import datetime, timedelta
import random

def create_test_data():
    """Create all test data"""
    app = create_app()
    
    with app.app_context():
        from models import db
        
        print("🚀 Creating Test Data for Music Streaming App")
        print("=" * 60)
        
        try:
            # Create test tracks
            print("🎵 Creating test tracks...")
            tracks_data = [
                {
                    'title': 'Blinding Lights',
                    'artist': 'The Weeknd',
                    'album': 'After Hours',
                    'genre': 'Pop',
                    'duration': 200,
                    'audio_url': 'https://example.com/audio1.mp3',
                    'cover_image': 'https://picsum.photos/300/300?random=1',
                    'play_count': random.randint(100, 1000),
                    'likes': random.randint(50, 500)
                },
                {
                    'title': 'Flowers',
                    'artist': 'Miley Cyrus',
                    'album': 'Endless Summer Vacation',
                    'genre': 'Pop',
                    'duration': 180,
                    'audio_url': 'https://example.com/audio2.mp3',
                    'cover_image': 'https://picsum.photos/300/300?random=2',
                    'play_count': random.randint(100, 1000),
                    'likes': random.randint(50, 500)
                },
                {
                    'title': 'Anti-Hero',
                    'artist': 'Taylor Swift',
                    'album': 'Midnights',
                    'genre': 'Pop',
                    'duration': 220,
                    'audio_url': 'https://example.com/audio3.mp3',
                    'cover_image': 'https://picsum.photos/300/300?random=3',
                    'play_count': random.randint(100, 1000),
                    'likes': random.randint(50, 500)
                },
                {
                    'title': 'As It Was',
                    'artist': 'Harry Styles',
                    'album': "Harry's House",
                    'genre': 'Pop',
                    'duration': 167,
                    'audio_url': 'https://example.com/audio4.mp3',
                    'cover_image': 'https://picsum.photos/300/300?random=4',
                    'play_count': random.randint(100, 1000),
                    'likes': random.randint(50, 500)
                },
                {
                    'title': 'Bad Guy',
                    'artist': 'Billie Eilish',
                    'album': 'When We All Fall Asleep, Where Do We Go?',
                    'genre': 'Alternative',
                    'duration': 194,
                    'audio_url': 'https://example.com/audio5.mp3',
                    'cover_image': 'https://picsum.photos/300/300?random=5',
                    'play_count': random.randint(100, 1000),
                    'likes': random.randint(50, 500)
                }
            ]
            
            tracks_created = 0
            for track_data in tracks_data:
                # Check if track already exists
                existing = Track.query.filter_by(
                    title=track_data['title'],
                    artist=track_data['artist']
                ).first()
                
                if not existing:
                    track = Track(**track_data)
                    db.session.add(track)
                    tracks_created += 1
            
            db.session.commit()
            print(f"✅ Created {tracks_created} test tracks")
            
            # Create test podcasts
            print("🎙️ Creating test podcasts...")
            podcasts_data = [
                {
                    'title': 'Tech Today',
                    'author': 'Tech Media Inc.',
                    'description': 'Daily tech news and updates from around the world.',
                    'cover_image': 'https://picsum.photos/300/300?random=101',
                    'category': 'Technology',
                    'total_episodes': 3
                },
                {
                    'title': 'Health & Wellness',
                    'author': 'Dr. Sarah Johnson',
                    'description': 'Tips for maintaining physical and mental health.',
                    'cover_image': 'https://picsum.photos/300/300?random=102',
                    'category': 'Health',
                    'total_episodes': 2
                },
                {
                    'title': 'Business Insights',
                    'author': 'Entrepreneur Network',
                    'description': 'Interviews with successful entrepreneurs and business leaders.',
                    'cover_image': 'https://picsum.photos/300/300?random=103',
                    'category': 'Business',
                    'total_episodes': 2
                }
            ]
            
            podcasts_created = 0
            episodes_created = 0
            
            for podcast_data in podcasts_data:
                # Check if podcast already exists
                existing = Podcast.query.filter_by(title=podcast_data['title']).first()
                
                if not existing:
                    podcast = Podcast(**podcast_data)
                    db.session.add(podcast)
                    db.session.flush()  # Get the ID
                    
                    podcasts_created += 1
                    
                    # Create episodes for this podcast
                    episodes = [
                        {
                            'podcast_id': podcast.id,
                            'title': f'{podcast.title} - Episode 1',
                            'description': 'In this episode, we discuss the latest developments.',
                            'duration': random.randint(1200, 3600),
                            'audio_url': f'https://example.com/podcast{podcast.id}_1.mp3',
                            'episode_number': 1,
                            'published_date': datetime.utcnow() - timedelta(days=7)
                        },
                        {
                            'podcast_id': podcast.id,
                            'title': f'{podcast.title} - Episode 2',
                            'description': 'Continuing our discussion from last week.',
                            'duration': random.randint(1200, 3600),
                            'audio_url': f'https://example.com/podcast{podcast.id}_2.mp3',
                            'episode_number': 2,
                            'published_date': datetime.utcnow() - timedelta(days=3)
                        }
                    ]
                    
                    # Add third episode for first podcast
                    if podcast.id == 1:
                        episodes.append({
                            'podcast_id': podcast.id,
                            'title': f'{podcast.title} - Episode 3',
                            'description': 'Special guest interview this week.',
                            'duration': random.randint(1200, 3600),
                            'audio_url': f'https://example.com/podcast{podcast.id}_3.mp3',
                            'episode_number': 3,
                            'published_date': datetime.utcnow()
                        })
                    
                    for episode_data in episodes:
                        episode = PodcastEpisode(**episode_data)
                        db.session.add(episode)
                        episodes_created += 1
            
            db.session.commit()
            print(f"✅ Created {podcasts_created} podcasts with {episodes_created} episodes")
            
            print("\n" + "=" * 60)
            print("📊 Test Data Summary:")
            print(f"   • Tracks: {tracks_created}")
            print(f"   • Podcasts: {podcasts_created}")
            print(f"   • Episodes: {episodes_created}")
            print("=" * 60)
            print("✅ Test data created successfully!")
            
            # Verify data was created
            total_tracks = Track.query.count()
            total_podcasts = Podcast.query.count()
            total_episodes = PodcastEpisode.query.count()
            
            print("\n📊 Database Verification:")
            print(f"   • Total tracks in DB: {total_tracks}")
            print(f"   • Total podcasts in DB: {total_podcasts}")
            print(f"   • Total episodes in DB: {total_episodes}")
            
        except Exception as e:
            db.session.rollback()
            print(f"❌ Error creating test data: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)

if __name__ == '__main__':
    create_test_data()