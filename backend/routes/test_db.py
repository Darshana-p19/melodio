"""
Database testing routes for development
"""

from flask import Blueprint, jsonify
from app import db
from models import User, Track, Podcast, PodcastEpisode, Playlist
from supabase_client import supabase_client

test_bp = Blueprint('test', __name__)

@test_bp.route('/db-status', methods=['GET'])
def db_status():
    """Check database connection status"""
    try:
        # Test database connection
        db.session.execute('SELECT 1')
        
        # Get table counts
        user_count = User.query.count()
        track_count = Track.query.count()
        podcast_count = Podcast.query.count()
        episode_count = PodcastEpisode.query.count()
        playlist_count = Playlist.query.count()
        
        return jsonify({
            'status': 'connected',
            'tables': {
                'users': user_count,
                'tracks': track_count,
                'podcasts': podcast_count,
                'podcast_episodes': episode_count,
                'playlists': playlist_count
            },
            'message': 'Database connection successful'
        }), 200
    except Exception as e:
        return jsonify({
            'status': 'disconnected',
            'error': str(e)
        }), 500

@test_bp.route('/create-test-data', methods=['POST'])
def create_test_data():
    """Create test data for development"""
    try:
        # Create test user if not exists
        if not User.query.filter_by(email='test@melodio.com').first():
            test_user = User(
                email='test@melodio.com',
                username='testuser',
                is_admin=False
            )
            test_user.set_password('test123')
            db.session.add(test_user)
        
        # Create test tracks
        test_tracks = [
            Track(
                title='Blinding Lights',
                artist='The Weeknd',
                album='After Hours',
                genre='Pop',
                duration=200,
                audio_url='https://example.com/audio1.mp3',
                cover_image='https://picsum.photos/300/300?random=1',
                play_count=1000,
                likes=500
            ),
            Track(
                title='Flowers',
                artist='Miley Cyrus',
                album='Endless Summer Vacation',
                genre='Pop',
                duration=180,
                audio_url='https://example.com/audio2.mp3',
                cover_image='https://picsum.photos/300/300?random=2',
                play_count=800,
                likes=400
            ),
            Track(
                title='Anti-Hero',
                artist='Taylor Swift',
                album='Midnights',
                genre='Pop',
                duration=220,
                audio_url='https://example.com/audio3.mp3',
                cover_image='https://picsum.photos/300/300?random=3',
                play_count=1200,
                likes=600
            )
        ]
        
        for track in test_tracks:
            if not Track.query.filter_by(title=track.title, artist=track.artist).first():
                db.session.add(track)
        
        # Create test podcast
        if not Podcast.query.filter_by(title='Tech Today').first():
            podcast = Podcast(
                title='Tech Today',
                author='Tech Media Inc.',
                description='Daily tech news and updates',
                cover_image='https://picsum.photos/300/300?random=4',
                category='Technology',
                total_episodes=2
            )
            db.session.add(podcast)
            db.session.flush()  # Get the podcast ID
            
            # Create podcast episodes
            episodes = [
                PodcastEpisode(
                    podcast_id=podcast.id,
                    title='AI Revolution 2024',
                    description='The latest developments in artificial intelligence',
                    duration=1800,
                    audio_url='https://example.com/podcast1.mp3',
                    episode_number=1
                ),
                PodcastEpisode(
                    podcast_id=podcast.id,
                    title='Web3 and Blockchain',
                    description='Understanding decentralized technologies',
                    duration=2400,
                    audio_url='https://example.com/podcast2.mp3',
                    episode_number=2
                )
            ]
            for episode in episodes:
                db.session.add(episode)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Test data created successfully',
            'data': {
                'tracks_created': len(test_tracks),
                'podcast_created': 1,
                'episodes_created': 2
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@test_bp.route('/supabase-test', methods=['GET'])
def supabase_test():
    """Test Supabase connection"""
    result = supabase_client.test_connection()
    return jsonify(result)