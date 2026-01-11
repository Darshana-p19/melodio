from extensions import db, jwt, cors
from flask import Flask, jsonify, Response, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity
from config import Config
import logging
import requests
import os
from datetime import datetime
import time
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from werkzeug.middleware.proxy_fix import ProxyFix
import secrets
from routes.podcast import podcast_bp

# Configure logging
logging.basicConfig(
    level=logging.DEBUG,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Security headers middleware
    @app.after_request
    def add_security_headers(response):
        # Security headers
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['X-XSS-Protection'] = '1; mode=block'
        response.headers['Strict-Transport-Security'] = 'max-age=31536000; includeSubDomains'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        
        # CSP for production
        if not app.debug:
            response.headers['Content-Security-Policy'] = (
                "default-src 'self'; "
                "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; "
                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                "font-src 'self' https://fonts.gstatic.com; "
                "img-src 'self' data: https:; "
                "connect-src 'self' https://www.soundhelix.com;"
            )
        
        return response
    
    # Trust proxy for rate limiting behind reverse proxy
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_port=1)
    
    
        # Initialize rate limiter
    # limiter = Limiter(
    #     get_remote_address,
    #     app=app,
    #     default_limits=["200 per minute", "50 per second"],
    #     storage_uri="memory://",
    # )
    
    limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per minute", "50 per second"],
    storage_uri="memory://",
    strategy="fixed-window",  # Add explicit strategy
)

    # CORS Configuration
    CORS(app, 
         resources={r"/api/*": {
             "origins": ["http://localhost:5173", "http://localhost:3000"],
             "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
             "allow_headers": ["Content-Type", "Authorization"],
             "supports_credentials": True,
             "max_age": 3600
         }})
    
    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    
    # ========== BASIC ROUTES ==========
    @app.route('/')
    def index():
        return jsonify({
            'message': 'Melodio Backend API',
            'version': '1.0.0',
            'endpoints': {
                'health': '/health',
                'api_health': '/api/health',
                'test': '/api/test',
                'music': '/api/music/direct/tracks',
                'podcasts': '/api/podcast/direct/'
            }
        })
    
    @app.route('/health')
    @limiter.exempt
    def health_check():
        return jsonify({
            'status': 'healthy',
            'service': 'Melodio Backend API',
            'version': '1.0.0',
            'timestamp': datetime.utcnow().isoformat()
        })
    
    @app.route('/api/health')
    @limiter.limit("30 per minute")
    def api_health_check():
        try:
            # Test database connection
            db.session.execute(text('SELECT 1'))
            db_status = 'connected'
        except Exception as e:
            db_status = f'error: {str(e)}'
            
        return jsonify({
            'status': 'healthy',
            'database': db_status,
            'timestamp': datetime.utcnow().isoformat()
        })
    
    @app.route('/api/test')
    def test_api():
        """Test endpoint - no auth required"""
        return jsonify({
            'status': 'OK',
            'message': 'API is working',
            'timestamp': datetime.utcnow().isoformat(),
            'endpoints': [
                'GET /api/music/direct/tracks',
                'GET /api/podcast/direct/',
                'GET /api/health',
                'GET /api/test'
            ]
        })
    
    # ========== STREAMING ROUTES ==========
    def stream_music(track_id):
        """Stream audio files through backend"""
        working_audio_urls = [
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
        ]
        
        audio_url = working_audio_urls[track_id % len(working_audio_urls)]
        logger.info(f"🎵 Streaming music track {track_id} from: {audio_url}")
        
        try:
            headers = {'User-Agent': 'Mozilla/5.0'}
            response = requests.get(audio_url, stream=True, timeout=30, headers=headers)
            
            return Response(
                response.iter_content(chunk_size=8192),
                content_type=response.headers.get('Content-Type', 'audio/mpeg'),
                headers={
                    'Accept-Ranges': 'bytes',
                    'Cache-Control': 'no-cache'
                }
            )
        except Exception as e:
            logger.error(f"Error streaming audio: {e}")
            return jsonify({'error': f'Failed to stream audio: {str(e)}'}), 500
    
    @app.route('/api/music/stream/<int:track_id>')
    @limiter.limit("50 per minute")
    def stream_music_endpoint(track_id):
        return stream_music(track_id)
    
    @app.route('/api/podcast/stream/<int:episode_id>')
    @limiter.limit("50 per minute") 
    def stream_podcast(episode_id):
        """Stream podcast audio files"""
        podcast_urls = [
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
            'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
        ]
        
        audio_url = podcast_urls[episode_id % len(podcast_urls)]
        logger.info(f"🎙️ Streaming podcast {episode_id} from: {audio_url}")
        
        try:
            headers = {'User-Agent': 'Mozilla/5.0'}
            response = requests.get(audio_url, stream=True, timeout=30, headers=headers)
            
            return Response(
                response.iter_content(chunk_size=8192),
                content_type=response.headers.get('Content-Type', 'audio/mpeg'),
                headers={
                    'Accept-Ranges': 'bytes',
                    'Cache-Control': 'no-cache'
                }
            )
        except Exception as e:
            logger.error(f"Error streaming podcast: {e}")
            return jsonify({'error': f'Failed to stream podcast: {str(e)}'}), 500
    
    # ========== DATA DEFINITIONS ==========
    REAL_PODCASTS = [
        {
            "id": 1,
            "title": "The Joe Rogan Experience",
            "author": "Joe Rogan",
            "description": "Long form conversations with a variety of guests",
            "category": "Comedy",
            "cover_image": "https://upload.wikimedia.org/wikipedia/en/9/9e/Joe_Rogan_Experience_logo.jpg",
            "total_episodes": 2000,
            "rating": 4.8,
            "likes": 1500000,
            "created_at": "2020-01-01"
        },
        # ... (keep your existing podcast data)
    ]

    REAL_TRACKS = [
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
            "waveform_data": [0.1, 0.3, 0.5, 0.8, 1.0, 0.9, 0.7, 0.4, 0.2, 0.1]
        },
        # ... (keep your existing track data)
    ]
    
    # ========== PUBLIC DIRECT ROUTES (NO AUTH) ==========
    
    @app.route('/api/music/direct/tracks', methods=['GET', 'OPTIONS'])
    @limiter.limit("60 per minute") 
    def get_tracks_direct():
        """Direct working music tracks endpoint - NO AUTH REQUIRED"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            return response
            
        logger.info("🎵 Serving real-world music tracks via DIRECT route")
        
        return jsonify({
            'success': True,
            'count': len(REAL_TRACKS),
            'tracks': REAL_TRACKS
        })
    
    @app.route('/api/podcast/direct/', methods=['GET', 'OPTIONS'])
    def get_podcasts_direct():
        """Direct working podcast endpoint - NO AUTH REQUIRED"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            return response
            
        logger.info("🎙️ Serving real-world podcasts via DIRECT route")
        
        return jsonify({
            'success': True,
            'count': len(REAL_PODCASTS),
            'podcasts': REAL_PODCASTS
        })
    
    @app.route('/api/music/direct/tracks/<int:track_id>', methods=['GET'])
    def get_track_direct(track_id):
        """Get specific track directly - NO AUTH REQUIRED"""
        track = next((t for t in REAL_TRACKS if t['id'] == track_id), None)
        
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
    
    @app.route('/api/podcast/direct/<int:podcast_id>', methods=['GET'])
    def get_podcast_direct(podcast_id):
        """Get specific podcast directly - NO AUTH REQUIRED"""
        podcast = next((p for p in REAL_PODCASTS if p['id'] == podcast_id), None)
        
        if podcast:
            return jsonify({
                'success': True,
                'podcast': podcast
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Podcast not found'
            }), 404
    
    # ========== RECENT ENDPOINTS (PUBLIC TEMPORARY FIX) ==========
    
    @app.route('/api/recent/', methods=['GET', 'OPTIONS'])
    @limiter.limit("100 per minute")
    def get_recent_public():
        """Public recent endpoint - NO AUTH REQUIRED (temporary)"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            return response
            
        # Return sample recent items
        recent_items = [
            {
                'id': 1,
                'item_id': 1,
                'item_type': 'track',
                'title': 'Flowers',
                'artist': 'Miley Cyrus',
                'duration': 200,
                'progress': 45,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/4/42/Miley_Cyrus_-_Flowers.png',
                'played_at': datetime.utcnow().isoformat(),
                'audio_url': 'http://localhost:5000/api/music/stream/1'
            },
            {
                'id': 2,
                'item_id': 2,
                'item_type': 'track',
                'title': 'Anti-Hero',
                'artist': 'Taylor Swift',
                'duration': 201,
                'progress': 30,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/9/9f/Taylor_Swift_-_Anti-Hero.png',
                'played_at': datetime.utcnow().isoformat(),
                'audio_url': 'http://localhost:5000/api/music/stream/2'
            }
        ]
        
        return jsonify({
            'success': True,
            'recently_played': recent_items,
            'count': len(recent_items),
            'message': 'Recent items (public endpoint)'
        })
    
    @app.route('/api/recent/resume', methods=['GET', 'OPTIONS'])
    @limiter.limit("100 per minute")
    def get_resume_public():
        """Public resume endpoint - NO AUTH REQUIRED (temporary)"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            return response
            
        # Return sample resume items
        resume_items = [
            {
                'id': 1,
                'item_id': 1,
                'item_type': 'track',
                'title': 'Flowers',
                'artist': 'Miley Cyrus',
                'duration': 200,
                'last_position': 45,
                'progress': 45,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/4/42/Miley_Cyrus_-_Flowers.png',
                'played_at': datetime.utcnow().isoformat(),
                'progress_percentage': 22.5,
                'audio_url': 'http://localhost:5000/api/music/stream/1'
            }
        ]
        
        return jsonify({
            'success': True,
            'resume_items': resume_items,
            'count': len(resume_items),
            'message': 'Resume items (public endpoint)'
        })
    
    # Handle rate limit exceeded
    @app.errorhandler(429)
    def ratelimit_handler(e):
        return jsonify({
            'error': 'Rate limit exceeded',
            'message': 'Too many requests. Please slow down.',
            'retry_after': e.description
        }), 429
    
    
    # ========== REGISTER BLUEPRINTS ==========
    
    # Auth blueprint (requires JWT)
    try:
        from routes.auth import auth_bp
        app.register_blueprint(auth_bp, url_prefix='/api/auth')
        logger.info("✅ Auth blueprint registered")
    except Exception as e:
        logger.error(f"Failed to register auth blueprint: {e}")
    
    # Other blueprints (optional - comment out if causing issues)
    try:
        from routes.music import music_bp
        app.register_blueprint(music_bp, url_prefix='/api/music')
        logger.info("✅ Music blueprint registered")
    except Exception as e:
        logger.warning(f"Music blueprint not available: {e}")
    
    try:
        from routes.podcast import podcast_bp
        app.register_blueprint(podcast_bp, url_prefix='/api/podcast')
        logger.info("✅ Podcast blueprint registered")
    except Exception as e:
        logger.warning(f"Podcast blueprint not available: {e}")
    
    try:
        from routes.recent import recent_bp
        # Register with NO_PREFIX to avoid conflicts
        app.register_blueprint(recent_bp)
        logger.info("✅ Recent blueprint registered")
    except Exception as e:
        logger.warning(f"Recent blueprint not available: {e}")
    
    try:
        from routes.search import search_bp
        app.register_blueprint(search_bp, url_prefix='/api/search')
        logger.info("✅ Search blueprint registered")
    except Exception as e:
        logger.warning(f"Search blueprint not available: {e}")
    
    try:
        # You need to import your admin blueprint
        from routes.admin import admin_bp
        app.register_blueprint(admin_bp, url_prefix='/api/admin')
        logger.info("✅ Admin blueprint registered")
    except Exception as e:
        logger.error(f"Failed to register admin blueprint: {e}")
        
    
    # ========== CORS MIDDLEWARE ==========
    
    @app.after_request
    def after_request(response):
        """Add CORS headers to all responses"""
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS')
        response.headers.add('Access-Control-Allow-Credentials', 'true')
        return response
    
    # ========== ERROR HANDLERS ==========
    
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            'error': 'Not found',
            'message': f'The requested URL {request.path} was not found',
            'status': 404
        }), 404
    
    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({
            'error': 'Unauthorized',
            'message': 'Authentication required',
            'status': 401
        }), 401
    
    @app.errorhandler(500)
    def internal_error(error):
        logger.error(f"Internal server error: {error}")
        return jsonify({
            'error': 'Internal server error',
            'message': 'Something went wrong on our end',
            'status': 500
        }), 500
        
    # In create_app() function, before registering blueprints:

    @app.route('/api/admin/upload/track', methods=['POST', 'OPTIONS'])
    def admin_upload_track_direct():
        """Direct admin upload endpoint for testing"""
        if request.method == 'OPTIONS':
            response = jsonify({'status': 'ok'})
            return response
        
        # Simple upload for testing
        try:
            if 'audio_file' not in request.files:
                return jsonify({'error': 'No file provided'}), 400
            
            file = request.files['audio_file']
            title = request.form.get('title', 'Untitled')
            artist = request.form.get('artist', 'Unknown')
            
            logger.info(f"Received upload: {title} by {artist}, file: {file.filename}")
            
            return jsonify({
                'success': True,
                'message': 'File received (test endpoint)',
                'filename': file.filename,
                'title': title,
                'artist': artist,
                'size': len(file.read())
            }), 200
        except Exception as e:
            logger.error(f"Upload error: {e}")
            return jsonify({'error': str(e)}), 500
     
    app.start_time = time.time()    
    
    return app


if __name__ == '__main__':
    app = create_app()
    logger.info("🚀 Starting Melodio Backend Server...")
    logger.info("📌 Public endpoints available without authentication:")
    logger.info("   GET /api/music/direct/tracks")
    logger.info("   GET /api/podcast/direct/")
    logger.info("   GET /api/recent/")
    logger.info("   GET /api/recent/resume")
    logger.info("   GET /api/health")
    logger.info("   GET /api/test")
    
    app.run(debug=True, host='0.0.0.0', port=5000)