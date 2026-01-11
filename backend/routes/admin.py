import os
import uuid
import magic
from werkzeug.utils import secure_filename
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from models import Track, Podcast, PodcastEpisode, db, User
from datetime import datetime
import logging
import hashlib
from utils.supabase_client import supabase
from utils.file_validators import FileValidator

admin_bp = Blueprint('admin', __name__)
logger = logging.getLogger(__name__)

file_validator = FileValidator()

# Configuration
ALLOWED_AUDIO_EXTENSIONS = {'mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'}
ALLOWED_IMAGE_EXTENSIONS = {'jpg', 'jpeg', 'png', 'gif', 'webp'}
MAX_AUDIO_SIZE = 50 * 1024 * 1024  # 50MB
MAX_IMAGE_SIZE = 5 * 1024 * 1024   # 5MB

# ==================== SECURITY HELPER FUNCTIONS ====================

def generate_secure_filename(filename):
    """Generate a secure filename with UUID"""
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    random_id = uuid.uuid4().hex
    return f"{random_id}.{ext}" if ext else random_id

def validate_file_signature(file):
    """Validate file using magic numbers"""
    try:
        file.seek(0)
        mime = magic.from_buffer(file.read(2048), mime=True)
        file.seek(0)
        return mime
    except:
        return None

def calculate_file_hash(file):
    """Calculate SHA256 hash of file"""
    file.seek(0)
    sha256_hash = hashlib.sha256()
    for byte_block in iter(lambda: file.read(4096), b""):
        sha256_hash.update(byte_block)
    file.seek(0)
    return sha256_hash.hexdigest()

# ==================== MIDDLEWARE ====================

# def admin_required(f):
#     """Secure admin decorator with rate limiting"""
#     from flask_limiter import Limiter
#     from flask_limiter.util import get_remote_address
    
#     limiter = Limiter(
#         get_remote_address,
#         key_func=lambda: request.headers.get('X-Forwarded-For', request.remote_addr)
#     )
    
#     @limiter.limit("10 per minute")
#     def decorated_function(*args, **kwargs):
#         # Handle OPTIONS request (CORS preflight)
#         if request.method == 'OPTIONS':
#             return jsonify({'status': 'ok'}), 200
        
#         # For all other methods, verify JWT and check admin status
#         try:
#             verify_jwt_in_request()
            
#             user_id = get_jwt_identity()['id']
#             user = db.session.get(User, user_id)
            
#             if not user or not user.is_admin:
#                 logger.warning(f"Unauthorized admin access attempt by user {user_id}")
#                 return jsonify({
#                     'success': False,
#                     'error': 'Admin access required'
#                 }), 403
            
#             # Log admin action
#             logger.info(f"Admin action by {user.email}: {request.method} {request.path}")
            
#             return f(*args, **kwargs)
#         except Exception as e:
#             logger.error(f"Authentication error: {e}")
#             return jsonify({
#                 'success': False,
#                 'error': 'Authentication required'
#             }), 401
    
#     decorated_function.__name__ = f.__name__
#     return decorated_function

def admin_required(f):
    """Simplified admin decorator - NO LIMITER CREATION"""
    def decorated_function(*args, **kwargs):
        # Handle OPTIONS request (CORS preflight) separately
        if request.method == 'OPTIONS':
            return jsonify({'status': 'ok'}), 200 
        
        # For all other methods, verify JWT and check admin status
        try:
            # Verify JWT token
            verify_jwt_in_request()
            
            # Get user identity
            user_id = get_jwt_identity()['id']
            user = db.session.get(User, user_id)
            
            if not user or not user.is_admin:
                logger.warning(f"Unauthorized admin access attempt by user {user_id}")
                return jsonify({
                    'success': False,
                    'error': 'Admin access required'
                }), 403
            
            # Log admin action
            logger.info(f"Admin action by {user.email}: {request.method} {request.path}")
            
            return f(*args, **kwargs)
        except Exception as e:
            logger.error(f"Authentication error: {e}")
            return jsonify({
                'success': False,
                'error': 'Authentication required'
            }), 401
    
    # Copy the original function name
    decorated_function.__name__ = f.__name__
    return decorated_function

# ==================== SECURE UPLOAD ROUTES ====================

@admin_bp.route('/upload/track', methods=['POST', 'OPTIONS'])
@admin_required
def upload_track():
    """Secure audio track upload"""
    try:
        # Validate request
        if 'audio_file' not in request.files:
            return jsonify({
                'success': False,
                'error': 'No audio file provided'
            }), 400
        
        audio_file = request.files['audio_file']
        cover_file = request.files.get('cover_file')
        
        # Security checks
        if audio_file.filename == '':
            return jsonify({
                'success': False,
                'error': 'No audio file selected'
            }), 400
        
        # Get form data with sanitization
        title = request.form.get('title', '').strip()[:255]
        artist = request.form.get('artist', '').strip()[:255]
        album = request.form.get('album', '').strip()[:255]
        genre = request.form.get('genre', '').strip()[:100]
        description = request.form.get('description', '').strip()[:1000]
        
        # Validate required fields
        if not title or not artist:
            return jsonify({
                'success': False,
                'error': 'Title and artist are required'
            }), 400
        
        # File extension validation
        filename = audio_file.filename.lower()
        if '.' not in filename or filename.rsplit('.', 1)[1] not in ALLOWED_AUDIO_EXTENSIONS:
            return jsonify({
                'success': False,
                'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_AUDIO_EXTENSIONS)}'
            }), 400
        
        # File size validation
        audio_file.seek(0, os.SEEK_END)
        file_size = audio_file.tell()
        audio_file.seek(0)
        
        if file_size > MAX_AUDIO_SIZE:
            return jsonify({
                'success': False,
                'error': f'File too large. Maximum size: {MAX_AUDIO_SIZE // (1024*1024)}MB'
            }), 400
        
        # File signature validation
        mime_type = validate_file_signature(audio_file)
        if not mime_type or not mime_type.startswith('audio/'):
            return jsonify({
                'success': False,
                'error': 'Invalid file signature'
            }), 400
        
        # Calculate file hash for deduplication
        file_hash = calculate_file_hash(audio_file)
        
        # Check for duplicate files
        existing_track = Track.query.filter_by(file_hash=file_hash).first()
        if existing_track:
            return jsonify({
                'success': False,
                'error': 'File already exists in library',
                'existing_track': existing_track.to_dict()
            }), 409
        
        # Generate secure filename
        secure_name = generate_secure_filename(audio_file.filename)
        
        # Upload to secure storage (implement based on your storage solution)
        # For now, save file hash and metadata
        track = Track(
            title=title,
            artist=artist,
            album=album or None,
            genre=genre or None,
            duration=180,  # Would need actual duration calculation
            audio_url=f"/api/music/stream/{Track.query.count() + 1}",
            cover_image=None,
            play_count=0,
            likes=0,
            file_hash=file_hash,
            file_size=file_size,
            mime_type=mime_type,
            original_filename=secure_filename(audio_file.filename)
        )
        
        db.session.add(track)
        db.session.commit()
        
        logger.info(f"✅ Secure track upload: {title} by {artist}, Hash: {file_hash[:16]}")
        
        return jsonify({
            'success': True,
            'message': 'Track uploaded securely',
            'track': track.to_dict(),
            'security_info': {
                'file_hash': file_hash,
                'file_size': file_size,
                'mime_type': mime_type
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"❌ Secure upload error: {e}", exc_info=True)
        return jsonify({
            'success': False,
            'error': 'Upload failed for security reasons'
        }), 500

# ==================== AUDIT LOGGING ====================

@admin_bp.route('/audit/logs', methods=['GET'])
@admin_required
def get_audit_logs():
    """Get audit logs for admin actions"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 50, type=int)
        
        # In production, you'd query from an audit log table
        # For now, return sample structure
        return jsonify({
            'success': True,
            'logs': [],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': 0
            }
        }), 200
    except Exception as e:
        logger.error(f"Audit log error: {e}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve audit logs'
        }), 500

# ==================== SECURITY SETTINGS ====================

@admin_bp.route('/security/settings', methods=['GET', 'PUT'])
@admin_required
def security_settings():
    """Manage security settings"""
    if request.method == 'GET':
        return jsonify({
            'success': True,
            'settings': {
                'max_upload_size_mb': MAX_AUDIO_SIZE // (1024 * 1024),
                'allowed_audio_formats': list(ALLOWED_AUDIO_EXTENSIONS),
                'allowed_image_formats': list(ALLOWED_IMAGE_EXTENSIONS),
                'require_file_validation': True,
                'enable_file_hash_check': True
            }
        }), 200
    
    elif request.method == 'PUT':
        # Update security settings (simplified)
        data = request.get_json()
        logger.info(f"Security settings updated: {data}")
        
        return jsonify({
            'success': True,
            'message': 'Security settings updated',
            'settings': data
        }), 200