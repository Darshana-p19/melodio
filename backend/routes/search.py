# backend/routes/recently_played.py
from flask import Blueprint, request, jsonify
from extensions import db
from models import RecentlyPlayed, Track, PodcastEpisode, User
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta

recently_played_bp = Blueprint('recently_played', __name__)
search_bp = Blueprint('search', __name__, url_prefix='/api/search')

@search_bp.route('/recent', methods=['GET'])
# @jwt_required()
def get_recent_searches():
    """Get recent searches"""
    try:
        # For now, return mock data
        recent_searches = [
            {"query": "rock music", "count": 15, "last_searched": "2024-01-08T10:30:00"},
            {"query": "pop hits", "count": 12, "last_searched": "2024-01-08T09:15:00"},
            {"query": "jazz classics", "count": 8, "last_searched": "2024-01-07T14:20:00"},
            {"query": "podcast news", "count": 6, "last_searched": "2024-01-07T11:45:00"},
            {"query": "electronic dance", "count": 5, "last_searched": "2024-01-06T16:30:00"}
        ]
        
        return jsonify({
            "searches": recent_searches,
            "total": len(recent_searches)
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@search_bp.route('/trending', methods=['GET'])
@jwt_required()
def get_trending_searches():
    """Get trending searches"""
    try:
        # For now, return mock data
        trending_searches = [
            {"query": "summer hits 2024", "trend": "up", "change": "+25%"},
            {"query": "mindfulness meditation", "trend": "up", "change": "+18%"},
            {"query": "workout motivation", "trend": "steady", "change": "+5%"},
            {"query": "study focus music", "trend": "up", "change": "+12%"},
            {"query": "true crime podcast", "trend": "down", "change": "-8%"}
        ]
        
        return jsonify({
            "trending": trending_searches,
            "updated_at": "2024-01-08T12:00:00"
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@search_bp.route('/suggestions', methods=['GET'])
@jwt_required()
def get_search_suggestions():
    """Get search suggestions"""
    try:
        query = request.args.get('q', '').lower()
        
        suggestions = [
            "rock music",
            "pop hits 2024", 
            "jazz classics",
            "electronic dance",
            "hip hop beats",
            "classical music",
            "podcast news",
            "true crime podcast",
            "mindfulness meditation",
            "workout motivation"
        ]
        
        # Filter suggestions based on query
        filtered = [s for s in suggestions if query in s.lower()]
        
        return jsonify({
            "query": query,
            "suggestions": filtered[:5]
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ========== RECENTLY PLAYED TRACKS/EPISODES ==========

@recently_played_bp.route('/recently-played', methods=['GET'])
@jwt_required()
def get_recently_played():
    """Get user's recently played items"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        # Get query parameters
        limit = request.args.get('limit', 20, type=int)
        item_type = request.args.get('type')  # 'track', 'episode', or None for both
        
        # Base query
        query = RecentlyPlayed.query.filter_by(user_id=user_id)
        
        # Filter by type if specified
        if item_type == 'track':
            query = query.filter(RecentlyPlayed.track_id.isnot(None))
        elif item_type == 'episode':
            query = query.filter(RecentlyPlayed.episode_id.isnot(None))
        
        # Get recent items
        recent_items = query.order_by(
            RecentlyPlayed.played_at.desc()
        ).limit(limit).all()
        
        # Group by date (Today, Yesterday, This Week, etc.)
        grouped_items = group_recent_items_by_date(recent_items)
        
        return jsonify({
            'success': True,
            'count': len(recent_items),
            'grouped_items': grouped_items,
            'recent_items': [item.to_dict() for item in recent_items]
        }), 200
        
    except Exception as e:
        print(f"Error fetching recently played: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to fetch recently played items'
        }), 500

def group_recent_items_by_date(items):
    """Group recently played items by date categories"""
    now = datetime.utcnow()
    today = now.date()
    yesterday = today - timedelta(days=1)
    week_start = today - timedelta(days=today.weekday())
    
    grouped = {
        'today': [],
        'yesterday': [],
        'this_week': [],
        'older': []
    }
    
    for item in items:
        item_date = item.played_at.date() if item.played_at else None
        
        if item_date == today:
            grouped['today'].append(item.to_dict())
        elif item_date == yesterday:
            grouped['yesterday'].append(item.to_dict())
        elif item_date >= week_start:
            grouped['this_week'].append(item.to_dict())
        else:
            grouped['older'].append(item.to_dict())
    
    return grouped

# ========== RECORD PLAYBACK PROGRESS ==========

@recently_played_bp.route('/record-playback', methods=['POST'])
@jwt_required()
def record_playback():
    """Record playback progress for a track or episode"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        data = request.get_json()
        
        # Validate required fields
        if not data.get('item_id') or not data.get('item_type') or 'progress' not in data:
            return jsonify({
                'success': False,
                'error': 'item_id, item_type, and progress are required'
            }), 400
        
        item_id = data['item_id']
        item_type = data['item_type']
        progress = data['progress']
        total_duration = data.get('total_duration', 0)
        
        # Validate item type
        if item_type not in ['track', 'episode']:
            return jsonify({
                'success': False,
                'error': 'item_type must be "track" or "episode"'
            }), 400
        
        # Check if item exists
        if item_type == 'track':
            item = Track.query.get(item_id)
            if not item:
                return jsonify({
                    'success': False,
                    'error': 'Track not found'
                }), 404
            total_duration = total_duration or item.duration
        else:  # episode
            item = PodcastEpisode.query.get(item_id)
            if not item:
                return jsonify({
                    'success': False,
                    'error': 'Episode not found'
                }), 404
            total_duration = total_duration or item.duration
        
        # Find existing recent play record
        if item_type == 'track':
            recent_play = RecentlyPlayed.query.filter_by(
                user_id=user_id,
                track_id=item_id
            ).first()
        else:
            recent_play = RecentlyPlayed.query.filter_by(
                user_id=user_id,
                episode_id=item_id
            ).first()
        
        # Create or update record
        if recent_play:
            recent_play.progress = progress
            recent_play.total_duration = total_duration
            recent_play.played_at = datetime.utcnow()
            recent_play.mark_as_completed()
        else:
            if item_type == 'track':
                recent_play = RecentlyPlayed(
                    user_id=user_id,
                    track_id=item_id,
                    progress=progress,
                    total_duration=total_duration
                )
            else:
                recent_play = RecentlyPlayed(
                    user_id=user_id,
                    episode_id=item_id,
                    progress=progress,
                    total_duration=total_duration
                )
            db.session.add(recent_play)
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Playback recorded',
            'recent_play': recent_play.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error recording playback: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========== GET RESUME POSITION ==========

@recently_played_bp.route('/resume/<item_type>/<int:item_id>', methods=['GET'])
@jwt_required()
def get_resume_position(item_type, item_id):
    """Get resume position for a specific track or episode"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        # Validate item type
        if item_type not in ['track', 'episode']:
            return jsonify({
                'success': False,
                'error': 'item_type must be "track" or "episode"'
            }), 400
        
        # Find recent play record
        if item_type == 'track':
            recent_play = RecentlyPlayed.query.filter_by(
                user_id=user_id,
                track_id=item_id
            ).first()
            item = Track.query.get(item_id)
        else:
            recent_play = RecentlyPlayed.query.filter_by(
                user_id=user_id,
                episode_id=item_id
            ).first()
            item = PodcastEpisode.query.get(item_id)
        
        if not item:
            return jsonify({
                'success': False,
                'error': 'Item not found'
            }), 404
        
        # If no recent play or completed, start from beginning
        if not recent_play or recent_play.completed:
            resume_position = 0
            can_resume = False
        else:
            resume_position = recent_play.progress
            can_resume = True
        
        # Don't resume if less than 10 seconds or more than 95% completed
        if resume_position < 10 or (recent_play and recent_play.progress_percentage >= 95):
            resume_position = 0
            can_resume = False
        
        return jsonify({
            'success': True,
            'item_type': item_type,
            'item_id': item_id,
            'resume_position': resume_position,
            'can_resume': can_resume,
            'total_duration': recent_play.total_duration if recent_play else item.duration,
            'progress_percentage': recent_play.progress_percentage if recent_play else 0,
            'last_played': recent_play.played_at.isoformat() if recent_play and recent_play.played_at else None
        }), 200
        
    except Exception as e:
        print(f"Error getting resume position: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========== CLEAR RECENT HISTORY ==========

@recently_played_bp.route('/clear-recent', methods=['POST'])
@jwt_required()
def clear_recent_history():
    """Clear user's recently played history"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        # Get optional filters
        data = request.get_json() or {}
        item_type = data.get('item_type')
        older_than_days = data.get('older_than_days')
        
        # Build query
        query = RecentlyPlayed.query.filter_by(user_id=user_id)
        
        # Apply filters
        if item_type == 'track':
            query = query.filter(RecentlyPlayed.track_id.isnot(None))
        elif item_type == 'episode':
            query = query.filter(RecentlyPlayed.episode_id.isnot(None))
        
        if older_than_days:
            cutoff_date = datetime.utcnow() - timedelta(days=older_than_days)
            query = query.filter(RecentlyPlayed.played_at < cutoff_date)
        
        # Get count before deletion
        count = query.count()
        
        # Delete records
        query.delete()
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Cleared {count} items from history',
            'cleared_count': count
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error clearing recent history: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========== GET CONTINUE LISTENING ==========

@recently_played_bp.route('/continue-listening', methods=['GET'])
@jwt_required()
def get_continue_listening():
    """Get items that user can continue listening to (not completed)"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        limit = request.args.get('limit', 10, type=int)
        
        # Get items that are not completed and have significant progress (> 10%)
        continue_items = RecentlyPlayed.query.filter_by(
            user_id=user_id,
            completed=False
        ).filter(
            RecentlyPlayed.progress > 0,
            db.func.coalesce(RecentlyPlayed.progress * 100.0 / db.func.nullif(RecentlyPlayed.total_duration, 0), 0) > 10
        ).order_by(
            RecentlyPlayed.played_at.desc()
        ).limit(limit).all()
        
        return jsonify({
            'success': True,
            'count': len(continue_items),
            'items': [item.to_dict() for item in continue_items]
        }), 200
        
    except Exception as e:
        print(f"Error getting continue listening: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ========== MARK AS COMPLETED ==========

@recently_played_bp.route('/mark-completed/<item_type>/<int:item_id>', methods=['POST'])
@jwt_required()
def mark_as_completed(item_type, item_id):
    """Mark a track or episode as completed"""
    try:
        current_user = get_jwt_identity()
        user_id = current_user.get('id') if isinstance(current_user, dict) else current_user
        
        # Validate item type
        if item_type not in ['track', 'episode']:
            return jsonify({
                'success': False,
                'error': 'item_type must be "track" or "episode"'
            }), 400
        
        # Find recent play record
        if item_type == 'track':
            recent_play = RecentlyPlayed.query.filter_by(
                user_id=user_id,
                track_id=item_id
            ).first()
        else:
            recent_play = RecentlyPlayed.query.filter_by(
                user_id=user_id,
                episode_id=item_id
            ).first()
        
        if not recent_play:
            return jsonify({
                'success': False,
                'error': 'No playback record found'
            }), 404
        
        # Mark as completed
        recent_play.completed = True
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Marked {item_type} as completed',
            'recent_play': recent_play.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error marking as completed: {str(e)}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500