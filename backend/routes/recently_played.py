from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import RecentlyPlayed, Track, PodcastEpisode, User, db
from datetime import datetime, timedelta

recently_played_bp = Blueprint('recently_played', __name__)

# ==================== RECENTLY PLAYED TRACKING ====================

@recently_played_bp.route('/record', methods=['POST'])
@jwt_required()
def record_play():
    """Record when a user plays a track or episode"""
    try:
        user_id = get_jwt_identity()['id']
        data = request.get_json()
        
        if not data:
            return jsonify({'success': False, 'error': 'No data provided'}), 400
        
        track_id = data.get('track_id')
        episode_id = data.get('episode_id')
        progress = data.get('progress', 0)
        completed = data.get('completed', False)
        
        # Validate that either track_id or episode_id is provided
        if not track_id and not episode_id:
            return jsonify({'success': False, 'error': 'Either track_id or episode_id is required'}), 400
        
        if track_id and episode_id:
            return jsonify({'success': False, 'error': 'Only one of track_id or episode_id can be provided'}), 400
        
        # Check if item exists
        if track_id:
            track = Track.query.get(track_id)
            if not track:
                return jsonify({'success': False, 'error': 'Track not found'}), 404
        else:
            episode = PodcastEpisode.query.get(episode_id)
            if not episode:
                return jsonify({'success': False, 'error': 'Episode not found'}), 404
        
        # Find existing record for this user and item
        existing_record = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            track_id=track_id,
            episode_id=episode_id
        ).order_by(RecentlyPlayed.played_at.desc()).first()
        
        if existing_record:
            # Update existing record
            existing_record.played_at = datetime.utcnow()
            existing_record.progress = progress
            existing_record.completed = completed
            
            # Increment play count if it's a new play (progress < 10 seconds)
            if track_id and progress < 10:
                track.play_count = (track.play_count or 0) + 1
        else:
            # Create new record
            recent_play = RecentlyPlayed(
                user_id=user_id,
                track_id=track_id,
                episode_id=episode_id,
                progress=progress,
                completed=completed
            )
            db.session.add(recent_play)
            
            # Increment play count for tracks
            if track_id:
                track.play_count = (track.play_count or 0) + 1
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Play recorded successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error recording play: {e}")
        return jsonify({'success': False, 'error': 'Failed to record play'}), 500

@recently_played_bp.route('/history', methods=['GET'])
@jwt_required()
def get_recently_played():
    """Get user's recently played items"""
    try:
        user_id = get_jwt_identity()['id']
        limit = request.args.get('limit', 50, type=int)
        page = request.args.get('page', 1, type=int)
        item_type = request.args.get('type')  # 'track', 'episode', or None for both
        
        # Base query
        query = RecentlyPlayed.query.filter_by(user_id=user_id)
        
        # Filter by type if specified
        if item_type == 'track':
            query = query.filter(RecentlyPlayed.track_id.isnot(None))
        elif item_type == 'episode':
            query = query.filter(RecentlyPlayed.episode_id.isnot(None))
        
        # Order by most recent
        query = query.order_by(RecentlyPlayed.played_at.desc())
        
        # Paginate
        pagination = query.paginate(page=page, per_page=limit, error_out=False)
        items = pagination.items
        
        # Get unique items (most recent play for each track/episode)
        unique_items = []
        seen_items = set()
        
        for item in items:
            item_key = f"{item.track_id or 0}-{item.episode_id or 0}"
            if item_key not in seen_items:
                seen_items.add(item_key)
                unique_items.append(item)
        
        return jsonify({
            'success': True,
            'items': [item.to_dict() for item in unique_items],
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
        current_app.logger.error(f"Error fetching recently played: {e}")
        return jsonify({'success': False, 'error': 'Failed to fetch recently played items'}), 500

@recently_played_bp.route('/resume/<item_type>/<int:item_id>', methods=['GET'])
@jwt_required()
def get_resume_position(item_type, item_id):
    """Get resume position for a track or episode"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Validate item_type
        if item_type not in ['track', 'episode']:
            return jsonify({'success': False, 'error': 'Invalid item type'}), 400
        
        # Build filter based on item type
        filter_kwargs = {'user_id': user_id}
        if item_type == 'track':
            filter_kwargs['track_id'] = item_id
            filter_kwargs['episode_id'] = None
        else:
            filter_kwargs['episode_id'] = item_id
            filter_kwargs['track_id'] = None
        
        # Get most recent play for this item
        recent_play = RecentlyPlayed.query.filter_by(**filter_kwargs)\
            .order_by(RecentlyPlayed.played_at.desc())\
            .first()
        
        if not recent_play:
            return jsonify({
                'success': True,
                'resume_available': False,
                'message': 'No previous play found'
            }), 200
        
        # Check if playback should resume
        # Resume if progress > 10 seconds and not completed
        should_resume = recent_play.progress > 10 and not recent_play.completed
        
        return jsonify({
            'success': True,
            'resume_available': should_resume,
            'progress': recent_play.progress,
            'played_at': recent_play.played_at.isoformat() if recent_play.played_at else None,
            'completed': recent_play.completed
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error getting resume position: {e}")
        return jsonify({'success': False, 'error': 'Failed to get resume position'}), 500

@recently_played_bp.route('/continue', methods=['GET'])
@jwt_required()
def get_continue_listening():
    """Get items that can be continued (not completed, progress > 10s)"""
    try:
        user_id = get_jwt_identity()['id']
        limit = request.args.get('limit', 10, type=int)
        
        # Get items that were played recently, have progress > 10s, and aren't completed
        query = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            completed=False
        ).filter(
            RecentlyPlayed.progress > 10
        ).order_by(
            RecentlyPlayed.played_at.desc()
        ).limit(limit)
        
        items = query.all()
        
        # Group by track/episode and get most recent
        continue_items = []
        seen_items = set()
        
        for item in items:
            item_key = f"{item.track_id or 0}-{item.episode_id or 0}"
            if item_key not in seen_items:
                seen_items.add(item_key)
                continue_items.append(item)
        
        return jsonify({
            'success': True,
            'items': [item.to_dict() for item in continue_items]
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error getting continue listening: {e}")
        return jsonify({'success': False, 'error': 'Failed to get continue listening'}), 500

@recently_played_bp.route('/clear', methods=['POST'])
@jwt_required()
def clear_recently_played():
    """Clear user's recently played history"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Delete all recently played items for this user
        deleted_count = RecentlyPlayed.query.filter_by(user_id=user_id).delete()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Cleared {deleted_count} items from history'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error clearing recently played: {e}")
        return jsonify({'success': False, 'error': 'Failed to clear history'}), 500

@recently_played_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_listening_stats():
    """Get user's listening statistics"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Calculate time range (last 30 days)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        
        # Get total listening time
        total_tracks_played = RecentlyPlayed.query.filter_by(
            user_id=user_id
        ).filter(
            RecentlyPlayed.track_id.isnot(None),
            RecentlyPlayed.played_at >= thirty_days_ago
        ).count()
        
        total_episodes_played = RecentlyPlayed.query.filter_by(
            user_id=user_id
        ).filter(
            RecentlyPlayed.episode_id.isnot(None),
            RecentlyPlayed.played_at >= thirty_days_ago
        ).count()
        
        # Get most played tracks
        from sqlalchemy import func
        most_played_tracks = db.session.query(
            Track,
            func.count(RecentlyPlayed.id).label('play_count')
        ).join(
            RecentlyPlayed, Track.id == RecentlyPlayed.track_id
        ).filter(
            RecentlyPlayed.user_id == user_id,
            RecentlyPlayed.played_at >= thirty_days_ago
        ).group_by(
            Track.id
        ).order_by(
            func.count(RecentlyPlayed.id).desc()
        ).limit(5).all()
        
        stats = {
            'total_tracks_played': total_tracks_played,
            'total_episodes_played': total_episodes_played,
            'total_items_played': total_tracks_played + total_episodes_played,
            'most_played_tracks': [
                {
                    'track': track.to_dict(),
                    'play_count': play_count
                }
                for track, play_count in most_played_tracks
            ],
            'time_period': 'last_30_days',
            'period_start': thirty_days_ago.isoformat()
        }
        
        return jsonify({
            'success': True,
            'stats': stats
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error getting listening stats: {e}")
        return jsonify({'success': False, 'error': 'Failed to get listening stats'}), 500