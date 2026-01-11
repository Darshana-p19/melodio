from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
# from app import db
from models import Track, Playlist, PlaylistTrack, RecentlyPlayed
from datetime import datetime
import requests
from utils.audio_metadata import get_audio_metadata
import logging
music_bp = Blueprint('music', __name__)
logger=logging.getLogger(__name__)

# Free music metadata API (MusicBrainz)
MUSICBRAINZ_API = "https://musicbrainz.org/ws/2/"
LASTFM_API = "http://ws.audioscrobbler.com/2.0/"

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
        "waveform_data": [0.1, 0.3, 0.5, 0.8, 1.0, 0.9, 0.7, 0.4, 0.2, 0.1]
    },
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
    """Get single track by ID"""
    try:
        track = Track.query.get_or_404(track_id)
        
        # Increment play count (for analytics)
        track.play_count += 1
        db.session.commit()
        
        return jsonify({
            'success': True,
            'track': track.to_dict()
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching track {track_id}: {e}")
        return jsonify({'error': 'Track not found'}), 404

@music_bp.route('/tracks/featured', methods=['GET'])
def get_featured_tracks():
    """Get featured/most popular tracks"""
    try:
        limit = request.args.get('limit', 10, type=int)
        
        # Get most played tracks
        featured_tracks = Track.query.order_by(
            Track.play_count.desc(),
            Track.likes.desc()
        ).limit(limit).all()
        
        return jsonify({
            'success': True,
            'tracks': [track.to_dict() for track in featured_tracks]
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching featured tracks: {e}")
        return jsonify({'error': 'Failed to fetch featured tracks'}), 500

@music_bp.route('/tracks/recent', methods=['GET'])
@jwt_required()
def get_recently_played():
    """Get user's recently played tracks"""
    try:
        user_id = get_jwt_identity()['id']
        limit = request.args.get('limit', 20, type=int)
        
        # Get recently played tracks for this user
        recent_plays = RecentlyPlayed.query.filter_by(
            user_id=user_id
        ).order_by(
            RecentlyPlayed.played_at.desc()
        ).limit(limit).all()
        
        tracks = []
        for play in recent_plays:
            if play.track:
                track_data = play.track.to_dict()
                track_data['played_at'] = play.played_at.isoformat()
                track_data['progress'] = play.progress
                tracks.append(track_data)
        
        return jsonify({
            'success': True,
            'tracks': tracks
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching recently played: {e}")
        return jsonify({'error': 'Failed to fetch recently played tracks'}), 500

@music_bp.route('/tracks/<int:track_id>/play', methods=['POST'])
@jwt_required()
def record_play(track_id):
    """Record when a user plays a track"""
    try:
        user_id = get_jwt_identity()['id']
        track = Track.query.get_or_404(track_id)
        
        # Get progress from request (optional)
        data = request.get_json() or {}
        progress = data.get('progress', 0)
        completed = data.get('completed', False)
        
        # Create or update recently played record
        recent_play = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            track_id=track_id
        ).order_by(RecentlyPlayed.played_at.desc()).first()
        
        if recent_play:
            # Update existing record
            recent_play.played_at = datetime.utcnow()
            recent_play.progress = progress
            recent_play.completed = completed
        else:
            # Create new record
            recent_play = RecentlyPlayed(
                user_id=user_id,
                track_id=track_id,
                progress=progress,
                completed=completed
            )
            db.session.add(recent_play)
        
        # Increment track play count
        track.play_count += 1
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Play recorded successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error recording play: {e}")
        return jsonify({'error': 'Failed to record play'}), 500

@music_bp.route('/tracks/<int:track_id>/like', methods=['POST'])
@jwt_required()
def like_track(track_id):
    """Like/unlike a track"""
    try:
        user_id = get_jwt_identity()['id']
        track = Track.query.get_or_404(track_id)
        
        data = request.get_json() or {}
        like = data.get('like', True)  # Default to like if not specified
        
        # For now, just increment/decrement likes count
        # In a real app, you'd have a separate likes table
        if like:
            track.likes += 1
        else:
            track.likes = max(0, track.likes - 1)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Track {"liked" if like else "unliked"} successfully',
            'likes': track.likes
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error liking track: {e}")
        return jsonify({'error': 'Failed to like track'}), 500

@music_bp.route('/test-cors', methods=['GET', 'OPTIONS'])
def test_cors():
    if request.method == 'OPTIONS':
        response = make_response()
        response.headers['Access-Control-Allow-Origin'] = 'http://localhost:5173'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        response.headers['Access-Control-Allow-Methods'] = 'GET, OPTIONS'
        response.headers['Access-Control-Max-Age'] = '3600'
        return response
    
    return jsonify({
        'success': True,
        'message': 'CORS test successful',
        'headers': dict(request.headers)
    })

@music_bp.route('/tracks/upload', methods=['POST'])
@jwt_required()
def upload_track():
    """Upload a new track (admin only)"""
    try:
        user_id = get_jwt_identity()['id']
        user = db.session.get(User, user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        
        # Check if file was uploaded
        if 'audio_file' not in request.files:
            return jsonify({'error': 'No audio file provided'}), 400
        
        audio_file = request.files['audio_file']
        
        if audio_file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Check file extension
        allowed_extensions = {'mp3', 'wav', 'm4a', 'ogg', 'flac'}
        if '.' not in audio_file.filename or \
           audio_file.filename.rsplit('.', 1)[1].lower() not in allowed_extensions:
            return jsonify({'error': 'Invalid file type'}), 400
        
        # Get form data
        title = request.form.get('title', '').strip()
        artist = request.form.get('artist', '').strip()
        album = request.form.get('album', '').strip()
        genre = request.form.get('genre', '').strip()
        
        if not title or not artist:
            return jsonify({'error': 'Title and artist are required'}), 400
        
        # Generate filename
        import secrets
        import os
        from werkzeug.utils import secure_filename
        
        filename = secure_filename(audio_file.filename)
        unique_filename = f"{secrets.token_hex(8)}_{filename}"
        
        # Save file temporarily
        temp_dir = 'temp_uploads'
        os.makedirs(temp_dir, exist_ok=True)
        temp_path = os.path.join(temp_dir, unique_filename)
        audio_file.save(temp_path)
        
        # Get audio metadata
        try:
            metadata = get_audio_metadata(temp_path)
            duration = metadata.get('duration', 0)
        except:
            duration = 0
        
        # Upload to Supabase storage
        from supabase_client import supabase_client
        
        storage_path = f"tracks/{unique_filename}"
        upload_result = supabase_client.upload_audio_file(temp_path, unique_filename)
        
        if not upload_result['success']:
            # Clean up temp file
            os.remove(temp_path)
            return jsonify({'error': 'Failed to upload file to storage'}), 500
        
        # Create track record
        track = Track(
            title=title,
            artist=artist,
            album=album,
            genre=genre,
            duration=duration,
            audio_url=upload_result['public_url'],
            cover_image=request.form.get('cover_image'),
            play_count=0,
            likes=0
        )
        
        db.session.add(track)
        db.session.commit()
        
        # Clean up temp file
        os.remove(temp_path)
        
        return jsonify({
            'success': True,
            'message': 'Track uploaded successfully',
            'track': track.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error uploading track: {e}")
        return jsonify({'error': 'Failed to upload track'}), 500

@music_bp.route('/tracks/<int:track_id>', methods=['PUT'])
@jwt_required()
def update_track(track_id):
    """Update track metadata (admin only)"""
    try:
        user_id = get_jwt_identity()['id']
        user = db.session.get(User, user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        
        track = Track.query.get_or_404(track_id)
        data = request.get_json() or {}
        
        # Update fields if provided
        if 'title' in data:
            track.title = data['title'].strip()
        if 'artist' in data:
            track.artist = data['artist'].strip()
        if 'album' in data:
            track.album = data['album'].strip()
        if 'genre' in data:
            track.genre = data['genre'].strip()
        if 'cover_image' in data:
            track.cover_image = data['cover_image']
        
        track.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Track updated successfully',
            'track': track.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error updating track: {e}")
        return jsonify({'error': 'Failed to update track'}), 500

@music_bp.route('/tracks/<int:track_id>', methods=['DELETE'])
@jwt_required()
def delete_track(track_id):
    """Delete a track (admin only)"""
    try:
        user_id = get_jwt_identity()['id']
        user = db.session.get(User, user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        
        track = Track.query.get_or_404(track_id)
        
        # Delete from storage (if using Supabase)
        try:
            from supabase_client import supabase_client
            # Extract storage path from URL
            if track.audio_url and 'storage/v1/object/public/' in track.audio_url:
                # Parse storage path from URL
                pass
        except:
            pass
        
        # Delete track from database
        db.session.delete(track)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Track deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error deleting track: {e}")
        return jsonify({'error': 'Failed to delete track'}), 500

@music_bp.route('/stream/<int:track_id>', methods=['GET'])
def stream_track(track_id):
    """Stream audio file with range support"""
    try:
        track = Track.query.get_or_404(track_id)
        
        # Get audio file from storage
        import requests
        
        # For Supabase storage
        if 'supabase.co' in track.audio_url:
            response = requests.get(track.audio_url, stream=True)
            
            # Handle range requests for seeking
            range_header = request.headers.get('Range')
            if range_header:
                # Parse range header
                # This is simplified - in production, implement proper range handling
                pass
            
            return response.content, 200, {
                'Content-Type': 'audio/mpeg',
                'Accept-Ranges': 'bytes'
            }
        else:
            # For local files or other URLs
            response = requests.get(track.audio_url)
            return response.content, 200, {'Content-Type': 'audio/mpeg'}
        
    except Exception as e:
        current_app.logger.error(f"Error streaming track: {e}")
        return jsonify({'error': 'Failed to stream track'}), 500

# MusicBrainz integration
@music_bp.route('/musicbrainz/search', methods=['GET'])
def search_musicbrainz():
    """Search for music metadata using MusicBrainz API"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({'error': 'Search query required'}), 400
        
        # Search MusicBrainz
        params = {
            'query': query,
            'fmt': 'json',
            'limit': 10
        }
        
        # Search recordings
        response = requests.get(f"{MUSICBRAINZ_API}recording", params=params)
        
        if response.status_code == 200:
            data = response.json()
            recordings = data.get('recordings', [])
            
            formatted_results = []
            for recording in recordings:
                # Extract artist info
                artists = recording.get('artist-credit', [])
                artist_names = []
                for artist in artists:
                    if 'artist' in artist:
                        artist_names.append(artist['artist']['name'])
                
                # Extract release info
                releases = recording.get('releases', [])
                album_name = releases[0]['title'] if releases else None
                
                formatted_results.append({
                    'id': recording.get('id'),
                    'title': recording.get('title'),
                    'artist': ', '.join(artist_names),
                    'album': album_name,
                    'duration': recording.get('length'),
                    'disambiguation': recording.get('disambiguation', '')
                })
            
            return jsonify({
                'success': True,
                'query': query,
                'results': formatted_results
            }), 200
        else:
            return jsonify({'error': 'MusicBrainz API error'}), 500
            
    except Exception as e:
        current_app.logger.error(f"Error searching MusicBrainz: {e}")
        return jsonify({'error': 'Search failed'}), 500

# In routes/music.py - Fix the search endpoint
@music_bp.route('/tracks/search', methods=['GET'])
def search_tracks():
    """Search tracks by query"""
    try:
        # Import INSIDE the function
        from models import Track, db
        from sqlalchemy import or_
        
        query = request.args.get('q', '')
        if not query or len(query) < 2:
            return jsonify({'error': 'Search query must be at least 2 characters'}), 400
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # Search in title, artist, and album
        search_results = Track.query.filter(
            or_(
                Track.title.ilike(f'%{query}%'),
                Track.artist.ilike(f'%{query}%'),
                Track.album.ilike(f'%{query}%'),
                Track.genre.ilike(f'%{query}%')
            )
        ).paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'success': True,
            'query': query,
            'tracks': [track.to_dict() for track in search_results.items],
            'pagination': {
                'page': search_results.page,
                'per_page': search_results.per_page,
                'total_pages': search_results.pages,
                'total_items': search_results.total,
                'has_next': search_results.has_next,
                'has_prev': search_results.has_prev
            }
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error searching tracks: {e}")
        return jsonify({'error': 'Search failed'}), 500

# Fix the genres endpoint
@music_bp.route('/genres', methods=['GET'])
def get_genres():
    """Get list of all available genres"""
    try:
        # Import INSIDE the function
        from models import Track, db
        
        # Get distinct genres from tracks
        genres = db.session.query(Track.genre).distinct().all()
        genre_list = [genre[0] for genre in genres if genre[0]]
        
        return jsonify({
            'success': True,
            'genres': sorted(genre_list)
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching genres: {e}")
        return jsonify({'error': 'Failed to fetch genres'}), 500

# Fix the artists endpoint
@music_bp.route('/artists', methods=['GET'])
def get_artists():
    """Get list of all artists"""
    try:
        # Import INSIDE the function
        from models import Track, db
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 50, type=int)
        
        # Get distinct artists with track count
        artists = db.session.query(
            Track.artist,
            db.func.count(Track.id).label('track_count')
        ).group_by(Track.artist).order_by(Track.artist).all()
        
        # Manual pagination
        total = len(artists)
        start = (page - 1) * per_page
        end = start + per_page
        
        paginated_artists = artists[start:end]
        
        artists_list = []
        for artist, track_count in paginated_artists:
            artists_list.append({
                'name': artist,
                'track_count': track_count
            })
        
        return jsonify({
            'success': True,
            'artists': artists_list,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'total_pages': (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching artists: {e}")
        return jsonify({'error': 'Failed to fetch artists'}), 500

# Fix the albums endpoint
@music_bp.route('/albums', methods=['GET'])
def get_albums():
    """Get list of all albums"""
    try:
        # Import INSIDE the function
        from models import Track, db
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        # Get distinct albums with artist and track count
        albums = db.session.query(
            Track.album,
            Track.artist,
            db.func.count(Track.id).label('track_count'),
            db.func.max(Track.cover_image).label('cover_image')
        ).filter(Track.album.isnot(None)).group_by(
            Track.album, Track.artist
        ).order_by(Track.album).all()
        
        # Manual pagination
        total = len(albums)
        start = (page - 1) * per_page
        end = start + per_page
        
        paginated_albums = albums[start:end]
        
        albums_list = []
        for album, artist, track_count, cover_image in paginated_albums:
            albums_list.append({
                'name': album,
                'artist': artist,
                'track_count': track_count,
                'cover_image': cover_image
            })
        
        return jsonify({
            'success': True,
            'albums': albums_list,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'total_pages': (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching albums: {e}")
        return jsonify({'error': 'Failed to fetch albums'}), 500
    
@music_bp.route('/stream/<int:track_id>', methods=['GET'])
def stream_track(track_id):
    """Stream audio file with proper range request support"""
    try:
        track = Track.query.get_or_404(track_id)
        
        # Check if track has audio URL
        if not track.audio_url:
            return jsonify({'error': 'No audio file available'}), 404
        
        # Handle different types of audio sources
        if track.audio_url.startswith('http'):
            # Remote URL (Supabase, S3, etc.)
            return stream_from_url(track.audio_url, track.duration)
        else:
            # Local file path
            return stream_from_file(track.audio_url, track.duration)
            
    except Exception as e:
        current_app.logger.error(f"Error streaming track {track_id}: {e}")
        return jsonify({'error': 'Failed to stream audio'}), 500

def stream_from_url(url, duration=None):
    """Stream audio from remote URL with range support"""
    try:
        # Get headers for range request
        headers = {}
        range_header = request.headers.get('Range')
        if range_header:
            headers['Range'] = range_header
        
        # Make request to remote server
        response = requests.get(url, headers=headers, stream=True)
        
        # Check if response is successful
        if response.status_code >= 400:
            return jsonify({'error': 'Failed to fetch audio'}), 500
        
        # Determine content type
        content_type = response.headers.get('Content-Type', 'audio/mpeg')
        
        # Handle range responses
        if range_header and response.status_code == 206:
            # Partial content response
            content_range = response.headers.get('Content-Range')
            content_length = response.headers.get('Content-Length')
            
            return Response(
                response.iter_content(chunk_size=8192),
                status=206,
                content_type=content_type,
                headers={
                    'Accept-Ranges': 'bytes',
                    'Content-Range': content_range,
                    'Content-Length': content_length
                },
                direct_passthrough=True
            )
        else:
            # Full content response
            content_length = response.headers.get('Content-Length')
            
            # If we know the duration, calculate content length
            if duration and not content_length:
                content_length = str(duration * 16000)  # Approximate bytes
            
            headers = {
                'Accept-Ranges': 'bytes',
                'Content-Length': content_length or '',
            }
            
            return Response(
                response.iter_content(chunk_size=8192),
                content_type=content_type,
                headers=headers,
                direct_passthrough=True
            )
            
    except Exception as e:
        current_app.logger.error(f"Error streaming from URL: {e}")
        return jsonify({'error': 'Streaming failed'}), 500

def stream_from_file(file_path, duration=None):
    """Stream audio from local file with range support"""
    try:
        # Check if file exists
        if not os.path.exists(file_path):
            return jsonify({'error': 'Audio file not found'}), 404
        
        # Get file size
        file_size = os.path.getsize(file_path)
        
        # Get range header
        range_header = request.headers.get('Range', None)
        
        # Determine content type
        content_type, _ = mimetypes.guess_type(file_path)
        if not content_type:
            content_type = 'audio/mpeg'
        
        # Handle range request
        if range_header:
            try:
                # Parse range header
                range_obj = Range.parse_range_header(range_header, file_size)
                
                if not range_obj or range_obj.ranges is None:
                    raise RequestedRangeNotSatisfiable(file_size)
                
                # For now, just handle single range (most common for audio)
                if len(range_obj.ranges) == 1:
                    start, end = range_obj.ranges[0]
                    
                    # Ensure valid range
                    if start is None:
                        start = file_size - end
                        end = file_size - 1
                    elif end is None:
                        end = file_size - 1
                    
                    if start >= file_size or end >= file_size or start > end:
                        raise RequestedRangeNotSatisfiable(file_size)
                    
                    length = end - start + 1
                    
                    # Create response with range
                    def generate():
                        with open(file_path, 'rb') as f:
                            f.seek(start)
                            remaining = length
                            while remaining > 0:
                                chunk_size = min(8192, remaining)
                                chunk = f.read(chunk_size)
                                if not chunk:
                                    break
                                remaining -= len(chunk)
                                yield chunk
                    
                    return Response(
                        generate(),
                        status=206,
                        content_type=content_type,
                        headers={
                            'Content-Range': f'bytes {start}-{end}/{file_size}',
                            'Accept-Ranges': 'bytes',
                            'Content-Length': str(length)
                        }
                    )
                
            except RequestedRangeNotSatisfiable:
                # Return full file if range is invalid
                pass
        
        # Return full file (no range or invalid range)
        return send_file(
            file_path,
            mimetype=content_type,
            as_attachment=False,
            conditional=True,
            headers={
                'Accept-Ranges': 'bytes',
                'Content-Length': str(file_size)
            }
        )
        
    except Exception as e:
        current_app.logger.error(f"Error streaming from file: {e}")
        return jsonify({'error': 'Streaming failed'}), 500

@music_bp.route('/podcast/stream/<int:episode_id>', methods=['GET'])
def stream_podcast_episode(episode_id):
    """Stream podcast episode audio"""
    try:
        episode = PodcastEpisode.query.get_or_404(episode_id)
        
        if not episode.audio_url:
            return jsonify({'error': 'No audio file available'}), 404
        
        # Use the same streaming logic
        if episode.audio_url.startswith('http'):
            return stream_from_url(episode.audio_url, episode.duration)
        else:
            return stream_from_file(episode.audio_url, episode.duration)
            
    except Exception as e:
        current_app.logger.error(f"Error streaming episode {episode_id}: {e}")
        return jsonify({'error': 'Failed to stream audio'}), 500
    
# In your app.py or music.py routes

@music_bp.route('/stream/<int:track_id>')
def stream_music(track_id):
    """
    Stream audio files through backend to avoid CORS issues
    """
    # GUARANTEED WORKING AUDIO URLs
    working_audio_urls = [
        'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3',  # Short beep
        'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3',  # Bell sound
        'https://www.soundjay.com/buttons/button-1.mp3',             # Button sound
        'https://www.soundjay.com/communication/sms-alert-1.mp3',    # SMS sound
        'https://www.soundjay.com/transportation/sounds/train-air-horn-01.mp3',  # Train horn
    ]
    
    # Select URL based on track_id
    index = (track_id - 1) % len(working_audio_urls)
    audio_url = working_audio_urls[index]
    
    try:
        logger.info(f"Streaming audio from: {audio_url}")
        
        # Stream the audio through backend (acts as proxy)
        response = requests.get(audio_url, stream=True, timeout=10)
        
        if response.status_code != 200:
            logger.error(f"Audio source returned {response.status_code}")
            # Fallback to default audio
            audio_url = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3'
            response = requests.get(audio_url, stream=True, timeout=10)
        
        # Return as streaming response
        return Response(
            response.iter_content(chunk_size=8192),
            content_type=response.headers.get('Content-Type', 'audio/mpeg'),
            headers={
                'Access-Control-Allow-Origin': '*',
                'Accept-Ranges': 'bytes',
                'Cache-Control': 'no-cache'
            }
        )
    except Exception as e:
        logger.error(f"Error streaming audio: {e}")
        return jsonify({'error': 'Failed to stream audio'}), 500

@podcast_bp.route('/stream/<int:episode_id>')
def stream_podcast(episode_id):
    """
    Stream podcast audio files
    """
    # Use soundjay.com URLs for podcasts too (they work)
    podcast_urls = [
        'https://www.soundjay.com/human/sounds/applause-01.mp3',      # Applause
        'https://www.soundjay.com/human/sounds/applause-02.mp3',      # More applause
        'https://www.soundjay.com/human/sounds/crowd-cheer-1.mp3',    # Crowd cheer
        'https://www.soundjay.com/nature/sounds/rain-01.mp3',         # Rain sound
        'https://www.soundjay.com/nature/sounds/ocean-wave-1.mp3',    # Ocean wave
    ]
    
    index = (episode_id - 1) % len(podcast_urls)
    audio_url = podcast_urls[index]
    
    try:
        logger.info(f"Streaming podcast from: {audio_url}")
        
        response = requests.get(audio_url, stream=True, timeout=10)
        
        if response.status_code != 200:
            # Fallback
            audio_url = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3'
            response = requests.get(audio_url, stream=True, timeout=10)
        
        return Response(
            response.iter_content(chunk_size=8192),
            content_type=response.headers.get('Content-Type', 'audio/mpeg'),
            headers={
                'Access-Control-Allow-Origin': '*',
                'Accept-Ranges': 'bytes',
                'Cache-Control': 'no-cache'
            }
        )
    except Exception as e:
        logger.error(f"Error streaming podcast: {e}")
        return jsonify({'error': 'Failed to stream podcast'}), 500