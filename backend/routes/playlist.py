from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Playlist, PlaylistTrack, Track, db
from datetime import datetime

playlist_bp = Blueprint('playlist', __name__)

# ==================== PLAYLIST CRUD ====================

@playlist_bp.route('/playlists', methods=['GET'])
@jwt_required()
def get_user_playlists():
    """Get all playlists for the current user"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        include_public = request.args.get('include_public', 'false').lower() == 'true'
        
        # Base query
        if include_public:
            # Get user's playlists + public playlists from other users
            query = Playlist.query.filter(
                (Playlist.user_id == user_id) | (Playlist.is_public == True)
            )
        else:
            # Only user's playlists
            query = Playlist.query.filter_by(user_id=user_id)
        
        # Sort by recent updates
        query = query.order_by(Playlist.updated_at.desc())
        
        # Paginate
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        playlists = pagination.items
        
        return jsonify({
            'success': True,
            'playlists': [playlist.to_dict() for playlist in playlists],
            'pagination': {
                'page': pagination.page,
                'per_page': pagination.per_page,
                'total_pages': pagination.pages,
                'total_items': pagination.total,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching playlists: {e}")
        return jsonify({'success': False, 'error': 'Failed to fetch playlists'}), 500

@playlist_bp.route('/playlists/<int:playlist_id>', methods=['GET'])
def get_playlist(playlist_id):
    """Get a specific playlist with its tracks"""
    try:
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check if playlist is public or user owns it
        user_id = None
        try:
            identity = get_jwt_identity()
            user_id = identity['id'] if identity else None
        except:
            pass
        
        if not playlist.is_public and playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Playlist is private'}), 403
        
        # Get playlist tracks with track details
        playlist_tracks = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id
        ).order_by(
            PlaylistTrack.position, PlaylistTrack.added_at
        ).all()
        
        playlist_data = playlist.to_dict()
        playlist_data['tracks'] = [pt.to_dict() for pt in playlist_tracks]
        
        return jsonify({
            'success': True,
            'playlist': playlist_data
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching playlist: {e}")
        return jsonify({'success': False, 'error': 'Playlist not found'}), 404

@playlist_bp.route('/playlists', methods=['POST'])
@jwt_required()
def create_playlist():
    """Create a new playlist"""
    try:
        user_id = get_jwt_identity()['id']
        data = request.get_json()
        
        if not data or not data.get('name'):
            return jsonify({'success': False, 'error': 'Playlist name is required'}), 400
        
        # Create playlist
        playlist = Playlist(
            user_id=user_id,
            name=data['name'],
            description=data.get('description', ''),
            is_public=data.get('is_public', True),
            cover_image=data.get('cover_image')
        )
        
        db.session.add(playlist)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Playlist created successfully',
            'playlist': playlist.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error creating playlist: {e}")
        return jsonify({'success': False, 'error': 'Failed to create playlist'}), 500

@playlist_bp.route('/playlists/<int:playlist_id>', methods=['PUT'])
@jwt_required()
def update_playlist(playlist_id):
    """Update a playlist"""
    try:
        user_id = get_jwt_identity()['id']
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Not authorized to update this playlist'}), 403
        
        data = request.get_json()
        
        if 'name' in data:
            playlist.name = data['name']
        if 'description' in data:
            playlist.description = data['description']
        if 'is_public' in data:
            playlist.is_public = data['is_public']
        if 'cover_image' in data:
            playlist.cover_image = data['cover_image']
        
        playlist.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Playlist updated successfully',
            'playlist': playlist.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error updating playlist: {e}")
        return jsonify({'success': False, 'error': 'Failed to update playlist'}), 500

@playlist_bp.route('/playlists/<int:playlist_id>', methods=['DELETE'])
@jwt_required()
def delete_playlist(playlist_id):
    """Delete a playlist"""
    try:
        user_id = get_jwt_identity()['id']
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Not authorized to delete this playlist'}), 403
        
        db.session.delete(playlist)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Playlist deleted successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error deleting playlist: {e}")
        return jsonify({'success': False, 'error': 'Failed to delete playlist'}), 500

# ==================== TRACK MANAGEMENT ====================

@playlist_bp.route('/playlists/<int:playlist_id>/tracks', methods=['POST'])
@jwt_required()
def add_track_to_playlist(playlist_id):
    """Add a track to playlist"""
    try:
        user_id = get_jwt_identity()['id']
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Not authorized to modify this playlist'}), 403
        
        data = request.get_json()
        track_id = data.get('track_id')
        
        if not track_id:
            return jsonify({'success': False, 'error': 'Track ID is required'}), 400
        
        # Check if track exists
        track = Track.query.get(track_id)
        if not track:
            return jsonify({'success': False, 'error': 'Track not found'}), 404
        
        # Check if track already in playlist
        existing = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id,
            track_id=track_id
        ).first()
        
        if existing:
            return jsonify({'success': False, 'error': 'Track already in playlist'}), 409
        
        # Get next position
        last_position = db.session.query(db.func.max(PlaylistTrack.position)).filter_by(
            playlist_id=playlist_id
        ).scalar() or 0
        
        # Add track to playlist
        playlist_track = PlaylistTrack(
            playlist_id=playlist_id,
            track_id=track_id,
            position=last_position + 1
        )
        
        db.session.add(playlist_track)
        playlist.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Track added to playlist',
            'playlist_track': playlist_track.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error adding track to playlist: {e}")
        return jsonify({'success': False, 'error': 'Failed to add track to playlist'}), 500

@playlist_bp.route('/playlists/<int:playlist_id>/tracks/<int:track_id>', methods=['DELETE'])
@jwt_required()
def remove_track_from_playlist(playlist_id, track_id):
    """Remove a track from playlist"""
    try:
        user_id = get_jwt_identity()['id']
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Not authorized to modify this playlist'}), 403
        
        # Find and remove the track
        playlist_track = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id,
            track_id=track_id
        ).first_or_404()
        
        db.session.delete(playlist_track)
        
        # Update positions of remaining tracks
        remaining_tracks = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id
        ).order_by(PlaylistTrack.position).all()
        
        for index, track in enumerate(remaining_tracks, 1):
            track.position = index
        
        playlist.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Track removed from playlist'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error removing track from playlist: {e}")
        return jsonify({'success': False, 'error': 'Failed to remove track from playlist'}), 500

@playlist_bp.route('/playlists/<int:playlist_id>/tracks/reorder', methods=['PUT'])
@jwt_required()
def reorder_tracks(playlist_id):
    """Reorder tracks in a playlist"""
    try:
        user_id = get_jwt_identity()['id']
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Not authorized to modify this playlist'}), 403
        
        data = request.get_json()
        track_order = data.get('track_order')  # Array of track IDs in new order
        
        if not track_order or not isinstance(track_order, list):
            return jsonify({'success': False, 'error': 'Invalid track order'}), 400
        
        # Update positions
        for position, track_id in enumerate(track_order, 1):
            playlist_track = PlaylistTrack.query.filter_by(
                playlist_id=playlist_id,
                track_id=track_id
            ).first()
            
            if playlist_track:
                playlist_track.position = position
        
        playlist.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Playlist tracks reordered'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error reordering tracks: {e}")
        return jsonify({'success': False, 'error': 'Failed to reorder tracks'}), 500

# ==================== BULK OPERATIONS ====================

@playlist_bp.route('/playlists/<int:playlist_id>/tracks/bulk', methods=['POST'])
@jwt_required()
def bulk_add_tracks(playlist_id):
    """Add multiple tracks to playlist at once"""
    try:
        user_id = get_jwt_identity()['id']
        playlist = Playlist.query.get_or_404(playlist_id)
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({'success': False, 'error': 'Not authorized to modify this playlist'}), 403
        
        data = request.get_json()
        track_ids = data.get('track_ids', [])
        
        if not track_ids or not isinstance(track_ids, list):
            return jsonify({'success': False, 'error': 'Invalid track IDs'}), 400
        
        # Get current max position
        last_position = db.session.query(db.func.max(PlaylistTrack.position)).filter_by(
            playlist_id=playlist_id
        ).scalar() or 0
        
        added_tracks = []
        skipped_tracks = []
        
        for track_id in track_ids:
            # Check if track exists
            track = Track.query.get(track_id)
            if not track:
                skipped_tracks.append({'track_id': track_id, 'reason': 'Track not found'})
                continue
            
            # Check if already in playlist
            existing = PlaylistTrack.query.filter_by(
                playlist_id=playlist_id,
                track_id=track_id
            ).first()
            
            if existing:
                skipped_tracks.append({'track_id': track_id, 'reason': 'Already in playlist'})
                continue
            
            # Add track
            last_position += 1
            playlist_track = PlaylistTrack(
                playlist_id=playlist_id,
                track_id=track_id,
                position=last_position
            )
            
            db.session.add(playlist_track)
            added_tracks.append(track_id)
        
        playlist.updated_at = datetime.utcnow()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Added {len(added_tracks)} tracks to playlist',
            'added': added_tracks,
            'skipped': skipped_tracks
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error in bulk add: {e}")
        return jsonify({'success': False, 'error': 'Failed to add tracks'}), 500

# ==================== SEARCH & DISCOVERY ====================

@playlist_bp.route('/playlists/public', methods=['GET'])
def get_public_playlists():
    """Get all public playlists"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        query = Playlist.query.filter_by(is_public=True)
        query = query.order_by(Playlist.updated_at.desc())
        
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        playlists = pagination.items
        
        return jsonify({
            'success': True,
            'playlists': [playlist.to_dict() for playlist in playlists],
            'pagination': {
                'page': pagination.page,
                'per_page': pagination.per_page,
                'total_pages': pagination.pages,
                'total_items': pagination.total,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching public playlists: {e}")
        return jsonify({'success': False, 'error': 'Failed to fetch public playlists'}), 500

@playlist_bp.route('/playlists/search', methods=['GET'])
def search_playlists():
    """Search playlists by name or description"""
    try:
        query = request.args.get('q', '')
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        if not query or len(query) < 2:
            return jsonify({'success': False, 'error': 'Search query must be at least 2 characters'}), 400
        
        search_query = f'%{query}%'
        
        results = Playlist.query.filter(
            Playlist.is_public == True,
            (Playlist.name.ilike(search_query)) | (Playlist.description.ilike(search_query))
        ).order_by(Playlist.updated_at.desc())
        
        pagination = results.paginate(page=page, per_page=per_page, error_out=False)
        playlists = pagination.items
        
        return jsonify({
            'success': True,
            'query': query,
            'playlists': [playlist.to_dict() for playlist in playlists],
            'pagination': {
                'page': pagination.page,
                'per_page': pagination.per_page,
                'total_pages': pagination.pages,
                'total_items': pagination.total,
                'has_next': pagination.has_next,
                'has_prev': pagination.has_prev
            }
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error searching playlists: {e}")
        return jsonify({'success': False, 'error': 'Search failed'}), 500

# Add this to your playlist_routes.py for testing only
@playlist_bp.route('/test/playlists/<int:playlist_id>/tracks/<int:track_id>', methods=['DELETE'])
def test_remove_track(playlist_id, track_id):
    """Temporary route for testing without auth"""
    try:
        # Find the association
        playlist_track = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id,
            track_id=track_id
        ).first()
        
        if not playlist_track:
            return jsonify({'error': 'Track not found in playlist'}), 404
        
        # Delete the association
        db.session.delete(playlist_track)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Track removed from playlist',
            'playlist_id': playlist_id,
            'track_id': track_id
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error removing track from playlist: {str(e)}")
        return jsonify({'error': str(e)}), 422

backend/routes/playlist.py
from flask import Blueprint, request, jsonify
from extensions import db
from models import Playlist, Track, PlaylistTrack, User
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

playlist_bp = Blueprint('playlist', __name__)

@playlist_bp.route('/playlists/<int:playlist_id>', methods=['GET'])
@jwt_required(optional=True)  # Make JWT optional
def get_playlist(playlist_id):
    """Get a specific playlist with its tracks"""
    try:
        playlist = Playlist.query.get(playlist_id)
        
        if not playlist:
            return jsonify({
                'error': 'Playlist not found',
                'success': False
            }), 404
        
        # Check if user is authenticated
        current_user = get_jwt_identity()
        
        # Check if playlist is public or user owns it
        if not playlist.is_public:
            if not current_user:
                return jsonify({
                    'error': 'Playlist is private',
                    'success': False
                }), 403
            
            user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
            
            if playlist.user_id != user_id:
                return jsonify({
                    'error': 'Playlist is private',
                    'success': False
                }), 403
        
        # Get playlist tracks with track details
        playlist_tracks = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id
        ).order_by(PlaylistTrack.position).all()
        
        # Get owner info
        owner = User.query.get(playlist.user_id)
        
        # Build response
        playlist_data = playlist.to_dict()
        playlist_data['owner_name'] = owner.username if owner else 'Unknown'
        playlist_data['tracks'] = []
        
        for pt in playlist_tracks:
            if pt.track:
                track_info = pt.track.to_dict()
                track_info['playlist_track_id'] = pt.id
                track_info['added_at'] = pt.added_at.isoformat() if pt.added_at else None
                track_info['position'] = pt.position
                playlist_data['tracks'].append(track_info)
        
        return jsonify({
            'success': True,
            'playlist': playlist_data
        }), 200
        
    except Exception as e:
        print(f"Error fetching playlist: {str(e)}")
        return jsonify({
            'error': 'Internal server error',
            'success': False
        }), 500

@playlist_bp.route('/playlists/<int:playlist_id>/tracks/<int:track_id>', methods=['DELETE'])
@jwt_required()
def remove_track_from_playlist(playlist_id, track_id):
    """Remove a track from playlist"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        # Find the playlist
        playlist = Playlist.query.get(playlist_id)
        if not playlist:
            return jsonify({
                'success': False,
                'error': 'Playlist not found'
            }), 404
        
        # Check ownership
        if playlist.user_id != user_id:
            return jsonify({
                'success': False,
                'error': 'Not authorized to modify this playlist'
            }), 403
        
        # Find the playlist track association
        playlist_track = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id,
            track_id=track_id
        ).first()
        
        if not playlist_track:
            return jsonify({
                'success': False,
                'error': 'Track not found in playlist'
            }), 404
        
        # Delete the association
        db.session.delete(playlist_track)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Track removed from playlist'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error removing track from playlist: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 422

# Test endpoint without auth for debugging
@playlist_bp.route('/test/playlists/<int:playlist_id>/tracks/<int:track_id>', methods=['DELETE'])
def test_remove_track(playlist_id, track_id):
    """Test endpoint without authentication"""
    try:
        print(f"TEST: Removing track {track_id} from playlist {playlist_id}")
        
        # Find the playlist track association
        playlist_track = PlaylistTrack.query.filter_by(
            playlist_id=playlist_id,
            track_id=track_id
        ).first()
        
        if not playlist_track:
            print(f"TEST: Track {track_id} not found in playlist {playlist_id}")
            return jsonify({
                'success': False,
                'error': 'Track not found in playlist'
            }), 404
        
        # Delete the association
        db.session.delete(playlist_track)
        db.session.commit()
        
        print(f"TEST: Successfully removed track {track_id} from playlist {playlist_id}")
        
        return jsonify({
            'success': True,
            'message': 'Track removed from playlist',
            'playlist_id': playlist_id,
            'track_id': track_id
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"TEST: Error removing track: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 422
    
