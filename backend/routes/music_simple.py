# routes/music_simple.py
from flask import Blueprint, jsonify, request
import logging

logger = logging.getLogger(__name__)

music_bp = Blueprint('music', __name__)

# REAL-WORLD MUSIC DATA
real_world_tracks = [
    {
        "id": 1,
        "title": "Blinding Lights",
        "artist": "The Weeknd",
        "album": "After Hours",
        "genre": "Synth-pop",
        "duration": 200,
        "audio_url": "http://localhost:5000/api/music/stream/1",
        "cover_image": "https://upload.wikimedia.org/wikipedia/en/c/c1/The_Weeknd_-_Blinding_Lights.png",
        "play_count": 2850000000,
        "likes": 12000000,
        "created_at": "2019-11-29",
        "bpm": 171,
        "waveform_data": [0.1, 0.3, 0.5, 0.8, 1.0, 0.9, 0.7, 0.4, 0.2, 0.1],
        "preview_url": "https://p.scdn.co/mp3-preview/5b2c4f1e1a7e2b3f4d5e6f7a8b9c0d1e2f3g4h5"
    },
    {
        "id": 2,
        "title": "Stay",
        "artist": "The Kid LAROI, Justin Bieber",
        "album": "F*CK LOVE 3",
        "genre": "Pop",
        "duration": 141,
        "audio_url": "http://localhost:5000/api/music/stream/2",
        "cover_image": "https://upload.wikimedia.org/wikipedia/en/4/4b/The_Kid_Laroi_and_Justin_Bieber_-_Stay.png",
        "play_count": 2450000000,
        "likes": 9800000,
        "created_at": "2021-07-09",
        "bpm": 170,
        "waveform_data": [0.2, 0.4, 0.6, 0.9, 0.8, 0.7, 0.5, 0.3, 0.1, 0.05],
        "preview_url": "https://p.scdn.co/mp3-preview/1a2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7"
    },
    {
        "id": 3,
        "title": "Bad Guy",
        "artist": "Billie Eilish",
        "album": "When We All Fall Asleep, Where Do We Go?",
        "genre": "Electropop",
        "duration": 194,
        "audio_url": "http://localhost:5000/api/music/stream/3",
        "cover_image": "https://upload.wikimedia.org/wikipedia/en/5/5e/Billie_Eilish_-_Bad_Guy.png",
        "play_count": 2150000000,
        "likes": 8500000,
        "created_at": "2019-03-29",
        "bpm": 135,
        "waveform_data": [0.05, 0.2, 0.4, 0.7, 0.9, 0.8, 0.6, 0.4, 0.2, 0.1],
        "preview_url": "https://p.scdn.co/mp3-preview/2b3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8"
    },
    {
        "id": 4,
        "title": "Shape of You",
        "artist": "Ed Sheeran",
        "album": "÷ (Divide)",
        "genre": "Pop",
        "duration": 233,
        "audio_url": "http://localhost:5000/api/music/stream/4",
        "cover_image": "https://upload.wikimedia.org/wikipedia/en/4/45/Divide_cover.png",
        "play_count": 3500000000,
        "likes": 15000000,
        "created_at": "2017-01-06",
        "bpm": 96,
        "waveform_data": [0.1, 0.3, 0.5, 0.7, 0.9, 0.8, 0.6, 0.4, 0.2, 0.1],
        "preview_url": "https://p.scdn.co/mp3-preview/3c4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9"
    },
    {
        "id": 5,
        "title": "Old Town Road",
        "artist": "Lil Nas X",
        "album": "7",
        "genre": "Country Rap",
        "duration": 113,
        "audio_url": "http://localhost:5000/api/music/stream/5",
        "cover_image": "https://upload.wikimedia.org/wikipedia/en/7/74/Old_Town_Road_cover.jpg",
        "play_count": 1650000000,
        "likes": 7200000,
        "created_at": "2018-12-03",
        "bpm": 136,
        "waveform_data": [0.3, 0.5, 0.7, 0.9, 0.8, 0.6, 0.4, 0.3, 0.2, 0.1],
        "preview_url": "https://p.scdn.co/mp3-preview/4d5e6f7g8h9i0j1k2l3m4n5o6p7q8r9s0"
    }
]

@music_bp.route('/tracks', methods=['GET'])
def get_tracks():
    """Get all tracks - REAL WORLD DATA"""
    logger.info("🎵 Serving real-world music tracks")
    
    return jsonify({
        'success': True,
        'count': len(real_world_tracks),
        'tracks': real_world_tracks
    })

@music_bp.route('/tracks/<int:track_id>', methods=['GET'])
def get_track(track_id):
    """Get specific track"""
    track = next((t for t in real_world_tracks if t['id'] == track_id), None)
    
    if track:
        return jsonify({
            'success': True,
            'track': track
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Track not found'
        }), 404

@music_bp.route('/tracks/<int:track_id>/like', methods=['POST'])
def like_track(track_id):
    """Like/unlike a track"""
    track = next((t for t in real_world_tracks if t['id'] == track_id), None)
    
    if track:
        # In real app, you'd check if user already liked it
        track['likes'] += 1
        
        return jsonify({
            'success': True,
            'message': 'Track liked',
            'likes': track['likes'],
            'track_id': track_id
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Track not found'
        }), 404

@music_bp.route('/genres', methods=['GET'])
def get_genres():
    """Get all available genres"""
    genres = list(set(track['genre'] for track in real_world_tracks))
    
    return jsonify({
        'success': True,
        'genres': sorted(genres)
    })

@music_bp.route('/featured', methods=['GET'])
def get_featured_tracks():
    """Get featured tracks (most popular)"""
    featured = sorted(real_world_tracks, key=lambda x: x['play_count'], reverse=True)[:5]
    
    return jsonify({
        'success': True,
        'tracks': featured
    })