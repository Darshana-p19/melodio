from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import RecentlyPlayed, Track, PodcastEpisode, db
from datetime import datetime, timedelta

recent_bp = Blueprint('recent', __name__)

@recent_bp.route('/recent', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_recent_compat():
    """Compatibility endpoint for /recent/recent"""
    # Call the existing get_recently_played function
    return get_recently_played()

@recent_bp.route('/resumable', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_resumable_compat():
    """Compatibility endpoint for /resumable"""
    # Call the existing get_resume_items function
    return get_resume_items()

@recent_bp.route('/', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_recently_played_with_options():
    """Get recently played with OPTIONS support"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,OPTIONS')
        return response
    
    # Original get_recently_played logic here
    # ... copy your existing get_recently_played function code ...

@recent_bp.route('/resume', methods=['GET', 'OPTIONS'])
@jwt_required()
def get_resume_items_with_options():
    """Get resume items with OPTIONS support"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,OPTIONS')
        return response

# ==================== TRACK RECENTLY PLAYED ====================

@recent_bp.route('/track/<int:track_id>', methods=['POST'])
@jwt_required()
def record_track_play(track_id):
    """Record when a user plays a track"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Get progress from request
        data = request.get_json() or {}
        progress = data.get('progress', 0)
        completed = data.get('completed', False)
        
        # Find existing recent play for this track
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
        
        db.session.commit()
        
        # Get track details for response
        track = Track.query.get(track_id)
        
        return jsonify({
            'success': True,
            'message': 'Play recorded successfully',
            'recent_play': recent_play.to_dict(),
            'track': track.to_dict() if track else None
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error recording track play: {e}")
        return jsonify({'success': False, 'error': 'Failed to record play'}), 500

@recent_bp.route('/episode/<int:episode_id>', methods=['POST'])
@jwt_required()
def record_episode_play(episode_id):
    """Record when a user plays a podcast episode"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Get progress from request
        data = request.get_json() or {}
        progress = data.get('progress', 0)
        completed = data.get('completed', False)
        
        # Find existing recent play for this episode
        recent_play = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            episode_id=episode_id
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
                episode_id=episode_id,
                progress=progress,
                completed=completed
            )
            db.session.add(recent_play)
        
        db.session.commit()
        
        # Get episode details for response
        episode = PodcastEpisode.query.get(episode_id)
        
        return jsonify({
            'success': True,
            'message': 'Play recorded successfully',
            'recent_play': recent_play.to_dict(),
            'episode': episode.to_dict() if episode else None
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error recording episode play: {e}")
        return jsonify({'success': False, 'error': 'Failed to record play'}), 500


# ==================== CLEAR HISTORY ====================

@recent_bp.route('/clear', methods=['DELETE'])
@jwt_required()
def clear_recent_history():
    """Clear user's recently played history"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Delete all recently played entries for user
        deleted_count = RecentlyPlayed.query.filter_by(user_id=user_id).delete()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Cleared {deleted_count} recently played items',
            'deleted_count': deleted_count
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error clearing recent history: {e}")
        return jsonify({'success': False, 'error': 'Failed to clear history'}), 500

# ==================== GET SPECIFIC ITEM PROGRESS ====================

@recent_bp.route('/track/<int:track_id>/progress', methods=['GET'])
@jwt_required()
def get_track_progress(track_id):
    """Get saved progress for a specific track"""
    try:
        user_id = get_jwt_identity()['id']
        
        recent_play = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            track_id=track_id
        ).order_by(RecentlyPlayed.played_at.desc()).first()
        
        if not recent_play:
            return jsonify({
                'success': True,
                'has_progress': False,
                'progress': 0,
                'completed': False
            }), 200
        
        return jsonify({
            'success': True,
            'has_progress': True,
            'progress': recent_play.progress,
            'completed': recent_play.completed,
            'last_played': recent_play.played_at.isoformat() if recent_play.played_at else None
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching track progress: {e}")
        return jsonify({'success': False, 'error': 'Failed to fetch progress'}), 500

@recent_bp.route('/episode/<int:episode_id>/progress', methods=['GET'])
@jwt_required()
def get_episode_progress(episode_id):
    """Get saved progress for a specific episode"""
    try:
        user_id = get_jwt_identity()['id']
        
        recent_play = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            episode_id=episode_id
        ).order_by(RecentlyPlayed.played_at.desc()).first()
        
        if not recent_play:
            return jsonify({
                'success': True,
                'has_progress': False,
                'progress': 0,
                'completed': False
            }), 200
        
        return jsonify({
            'success': True,
            'has_progress': True,
            'progress': recent_play.progress,
            'completed': recent_play.completed,
            'last_played': recent_play.played_at.isoformat() if recent_play.played_at else None
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching episode progress: {e}")
        return jsonify({'success': False, 'error': 'Failed to fetch progress'}), 500

# ==================== STATISTICS ====================

@recent_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_listening_stats():
    """Get user listening statistics"""
    try:
        user_id = get_jwt_identity()['id']
        days = request.args.get('days', 30, type=int)
        
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        
        # Get all recent plays in timeframe
        recent_plays = RecentlyPlayed.query.filter_by(
            user_id=user_id
        ).filter(
            RecentlyPlayed.played_at >= cutoff_date
        ).all()
        
        # Calculate statistics
        total_time = sum(p.progress for p in recent_plays)
        completed_count = sum(1 for p in recent_plays if p.completed)
        track_count = sum(1 for p in recent_plays if p.track_id)
        episode_count = sum(1 for p in recent_plays if p.episode_id)
        
        # Calculate daily average
        days_active = min(days, (datetime.utcnow() - min(p.played_at for p in recent_plays)).days + 1) if recent_plays else 1
        daily_avg = total_time / days_active if days_active > 0 else 0
        
        # Get most played tracks
        track_plays = {}
        for play in recent_plays:
            if play.track_id:
                track_plays[play.track_id] = track_plays.get(play.track_id, 0) + 1
        
        most_played_tracks = sorted(
            [(track_id, count) for track_id, count in track_plays.items()],
            key=lambda x: x[1],
            reverse=True
        )[:5]
        
        # Get listening hours by day of week
        day_counts = {i: 0 for i in range(7)}  # 0=Monday, 6=Sunday
        for play in recent_plays:
            day_of_week = play.played_at.weekday()
            day_counts[day_of_week] += play.progress
        
        stats = {
            'total_plays': len(recent_plays),
            'total_time_seconds': total_time,
            'total_time_formatted': str(timedelta(seconds=total_time)),
            'completed_plays': completed_count,
            'completion_rate': (completed_count / len(recent_plays)) * 100 if recent_plays else 0,
            'track_plays': track_count,
            'episode_plays': episode_count,
            'daily_average_seconds': daily_avg,
            'daily_average_formatted': str(timedelta(seconds=daily_avg)),
            'most_played_tracks': most_played_tracks,
            'listening_by_day': day_counts,
            'timeframe_days': days
        }
        
        return jsonify({
            'success': True,
            'stats': stats
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching listening stats: {e}")
        return jsonify({'success': False, 'error': 'Failed to fetch statistics'}), 500
    
@recent_bp.route('/', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)  # CHANGED FROM @jwt_required()
def get_recently_played():
    """Get recently played items - public access allowed"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,OPTIONS')
        response.headers.add('Access-Control-Max-Age', '3600')
        return response
    
    try:
        current_user = get_jwt_identity()
        limit = request.args.get('limit', default=10, type=int)
        content_type = request.args.get('type', default='all')
        
        # Mock data for public access
        mock_recently_played = [
            {
                'id': 1,
                'track_id': 1,
                'title': 'Flowers',
                'artist': 'Miley Cyrus',
                'duration': 200,
                'progress': 45,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/4/42/Miley_Cyrus_-_Flowers.png',
                'type': 'track',
                'played_at': datetime.utcnow().isoformat(),
                'audio_url': 'http://localhost:5000/api/music/stream/1'
            },
            {
                'id': 2,
                'track_id': 2,
                'title': 'Anti-Hero',
                'artist': 'Taylor Swift',
                'duration': 201,
                'progress': 60,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/9/9f/Taylor_Swift_-_Anti-Hero.png',
                'type': 'track',
                'played_at': datetime.utcnow().isoformat(),
                'audio_url': 'http://localhost:5000/api/music/stream/2'
            },
            {
                'id': 3,
                'episode_id': 1,
                'title': 'The Joe Rogan Experience',
                'artist': 'Joe Rogan',
                'duration': 7200,
                'progress': 1800,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/9/9e/Joe_Rogan_Experience_logo.jpg',
                'type': 'podcast',
                'played_at': datetime.utcnow().isoformat(),
                'audio_url': 'http://localhost:5000/api/podcast/stream/1'
            }
        ]
        
        # Filter by type if requested
        if content_type == 'track':
            filtered_items = [item for item in mock_recently_played if item['type'] == 'track']
        elif content_type == 'podcast' or content_type == 'episode':
            filtered_items = [item for item in mock_recently_played if item['type'] == 'podcast']
        else:
            filtered_items = mock_recently_played
        
        return jsonify({
            'success': True,
            'recently_played': filtered_items[:limit],
            'count': len(filtered_items[:limit]),
            'limit': limit,
            'type': content_type,
            'authenticated': bool(current_user),
            'message': f'Found {len(filtered_items[:limit])} recently played items'
        })
        
    except Exception as e:
        current_app.logger.error(f"Error in get_recently_played: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@recent_bp.route('/resume', methods=['GET', 'OPTIONS'])
@jwt_required(optional=True)  # CHANGED FROM @jwt_required()
def get_resume_items():
    """Get items to resume playing - public access allowed"""
    if request.method == 'OPTIONS':
        response = jsonify({'status': 'ok'})
        response.headers.add('Access-Control-Allow-Origin', 'http://localhost:5173')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,OPTIONS')
        response.headers.add('Access-Control-Max-Age', '3600')
        return response
    
    try:
        current_user = get_jwt_identity()
        
        mock_resume_items = [
            {
                'id': 1,
                'track_id': 1,
                'title': 'Flowers',
                'artist': 'Miley Cyrus',
                'duration': 200,
                'last_position': 45,
                'progress': 45,
                'cover_image': 'https://upload.wikimedia.org/wikipedia/en/4/42/Miley_Cyrus_-_Flowers.png',
                'type': 'track',
                'played_at': datetime.utcnow().isoformat(),
                'progress_percentage': 22.5,
                'audio_url': 'http://localhost:5000/api/music/stream/1'
            }
        ]
        
        return jsonify({
            'success': True,
            'resume_items': mock_resume_items,
            'count': len(mock_resume_items),
            'authenticated': bool(current_user),
            'message': f'Found {len(mock_resume_items)} items to resume'
        })
        
    except Exception as e:
        current_app.logger.error(f"Error in get_resume_items: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========== OTHER ROUTES (STILL REQUIRE AUTH) ==========

@recent_bp.route('/record', methods=['POST'])
@jwt_required()
def record_play():
    """Record play - requires authentication"""
    try:
        user_id = get_jwt_identity()['id']
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        # Your recording logic here...
        
        return jsonify({
            'success': True,
            'message': 'Play recorded successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
   