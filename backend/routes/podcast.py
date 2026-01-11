from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
# from app import db
from models import Podcast, PodcastEpisode, RecentlyPlayed
from datetime import datetime
import requests
import feedparser

podcast_bp = Blueprint('podcast', __name__)

# PodcastIndex API (free podcast database)
PODCASTINDEX_API = "https://api.podcastindex.org/api/1.0"

@podcast_bp.route('/', methods=['GET'])
def get_podcasts():
    """Get all podcasts with pagination"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        category = request.args.get('category')
        
        query = Podcast.query
        
        if category:
            query = query.filter(Podcast.category.ilike(f'%{category}%'))
        
        sort_by = request.args.get('sort_by', 'created_at')
        if sort_by == 'total_episodes':
            query = query.order_by(Podcast.total_episodes.desc())
        else:
            query = query.order_by(Podcast.created_at.desc())
        
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        podcasts = pagination.items
        
        return jsonify({
            'success': True,
            'podcasts': [podcast.to_dict() for podcast in podcasts],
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
        current_app.logger.error(f"Error fetching podcasts: {e}")
        return jsonify({'error': 'Failed to fetch podcasts'}), 500

@podcast_bp.route('/<int:podcast_id>', methods=['GET'])
def get_podcast(podcast_id):
    """Get single podcast by ID with episodes"""
    try:
        podcast = Podcast.query.get_or_404(podcast_id)
        
        episodes = PodcastEpisode.query.filter_by(
            podcast_id=podcast_id
        ).order_by(
            PodcastEpisode.episode_number.desc()
        ).all()
        
        podcast_data = podcast.to_dict()
        podcast_data['episodes'] = [episode.to_dict() for episode in episodes]
        
        return jsonify({
            'success': True,
            'podcast': podcast_data
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching podcast: {e}")
        return jsonify({'error': 'Podcast not found'}), 404

@podcast_bp.route('/search', methods=['GET'])
def search_podcasts():
    """Search podcasts by query"""
    try:
        query = request.args.get('q', '')
        if not query or len(query) < 2:
            return jsonify({'error': 'Search query must be at least 2 characters'}), 400
        
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        
        search_results = Podcast.query.filter(
            or_(
                Podcast.title.ilike(f'%{query}%'),
                Podcast.author.ilike(f'%{query}%'),
                Podcast.description.ilike(f'%{query}%'),
                Podcast.category.ilike(f'%{query}%')
            )
        ).paginate(page=page, per_page=per_page, error_out=False)
        
        return jsonify({
            'success': True,
            'query': query,
            'podcasts': [podcast.to_dict() for podcast in search_results.items],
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
        current_app.logger.error(f"Error searching podcasts: {e}")
        return jsonify({'error': 'Search failed'}), 500

@podcast_bp.route('/podcasts/featured', methods=['GET'])
def get_featured_podcasts():
    """Get featured podcasts"""
    try:
        limit = request.args.get('limit', 10, type=int)
        
        # Get podcasts with most episodes
        featured_podcasts = Podcast.query.order_by(
            Podcast.total_episodes.desc()
        ).limit(limit).all()
        
        return jsonify({
            'success': True,
            'podcasts': [podcast.to_dict() for podcast in featured_podcasts]
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching featured podcasts: {e}")
        return jsonify({'error': 'Failed to fetch featured podcasts'}), 500

# @podcast_bp.route('/podcasts/categories', methods=['GET'])
# def get_podcast_categories():
#     """Get list of podcast categories"""
#     try:
#         categories = db.session.query(Podcast.category).distinct().all()
#         category_list = [category[0] for category in categories if category[0]]
        
#         return jsonify({
#             'success': True,
#             'categories': sorted(category_list)
#         }), 200
        
#     except Exception as e:
#         current_app.logger.error(f"Error fetching categories: {e}")
#         return jsonify({'error': 'Failed to fetch categories'}), 500

@podcast_bp.route('/podcasts/categories', methods=['GET'])
def get_podcast_categories():
    """Get list of podcast categories"""
    try:
        # Import INSIDE the function
        from models import Podcast, db
        
        categories = db.session.query(Podcast.category).distinct().all()
        category_list = [category[0] for category in categories if category[0]]
        
        return jsonify({
            'success': True,
            'categories': sorted(category_list)
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching categories: {e}")
        return jsonify({'error': 'Failed to fetch categories'}), 500

@podcast_bp.route('/episodes', methods=['GET'])
def get_episodes():
    """Get all episodes with pagination"""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        podcast_id = request.args.get('podcast_id', type=int)
        
        query = PodcastEpisode.query
        
        if podcast_id:
            query = query.filter_by(podcast_id=podcast_id)
        
        query = query.order_by(PodcastEpisode.published_date.desc())
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        episodes = pagination.items
        
        # Include podcast info for each episode
        episodes_data = []
        for episode in episodes:
            episode_data = episode.to_dict()
            if episode.podcast_show:
                episode_data['podcast'] = episode.podcast_show.to_dict()
            episodes_data.append(episode_data)
        
        return jsonify({
            'success': True,
            'episodes': episodes_data,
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
        current_app.logger.error(f"Error fetching episodes: {e}")
        return jsonify({'error': 'Failed to fetch episodes'}), 500

@podcast_bp.route('/episodes/<int:episode_id>', methods=['GET'])
def get_episode(episode_id):
    """Get single episode by ID"""
    try:
        episode = PodcastEpisode.query.get_or_404(episode_id)
        episode_data = episode.to_dict()
        
        # Include podcast info
        if episode.podcast_show:
            episode_data['podcast'] = episode.podcast_show.to_dict()
        
        return jsonify({
            'success': True,
            'episode': episode_data
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching episode: {e}")
        return jsonify({'error': 'Episode not found'}), 404

@podcast_bp.route('/episodes/<int:episode_id>/play', methods=['POST'])
@jwt_required()
def record_episode_play(episode_id):
    """Record when a user plays a podcast episode"""
    try:
        user_id = get_jwt_identity()['id']
        episode = PodcastEpisode.query.get_or_404(episode_id)
        
        # Get progress from request
        data = request.get_json() or {}
        progress = data.get('progress', 0)
        completed = data.get('completed', False)
        
        # Create or update recently played record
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
        
        return jsonify({
            'success': True,
            'message': 'Play recorded successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error recording episode play: {e}")
        return jsonify({'error': 'Failed to record play'}), 500

@podcast_bp.route('/podcasts/import/rss', methods=['POST'])
@jwt_required()
def import_podcast_rss():
    """Import podcast from RSS feed URL"""
    try:
        user_id = get_jwt_identity()['id']
        user = db.session.get(User, user_id)
        
        if not user or not user.is_admin:
            return jsonify({'error': 'Admin access required'}), 403
        
        data = request.get_json() or {}
        rss_url = data.get('rss_url')
        
        if not rss_url:
            return jsonify({'error': 'RSS URL is required'}), 400
        
        # Parse RSS feed
        feed = feedparser.parse(rss_url)
        
        if feed.bozo:
            return jsonify({'error': 'Invalid RSS feed'}), 400
        
        # Extract podcast info
        podcast_info = feed.feed
        
        # Check if podcast already exists
        existing_podcast = Podcast.query.filter_by(
            title=podcast_info.title
        ).first()
        
        if existing_podcast:
            return jsonify({
                'error': 'Podcast already exists',
                'podcast_id': existing_podcast.id
            }), 409
        
        # Create podcast
        podcast = Podcast(
            title=podcast_info.title,
            author=podcast_info.get('author', 'Unknown'),
            description=podcast_info.get('description', ''),
            cover_image=podcast_info.get('image', {}).get('href', ''),
            category=podcast_info.get('category', 'Uncategorized')
        )
        
        db.session.add(podcast)
        db.session.flush()  # Get the podcast ID
        
        # Import episodes
        episodes_imported = 0
        for entry in feed.entries[:50]:  # Limit to 50 episodes
            # Check if episode already exists
            existing_episode = PodcastEpisode.query.filter_by(
                title=entry.title,
                podcast_id=podcast.id
            ).first()
            
            if not existing_episode:
                # Find audio enclosure
                audio_url = None
                for link in entry.get('links', []):
                    if link.get('type', '').startswith('audio/'):
                        audio_url = link.href
                        break
                
                if not audio_url and entry.get('enclosures'):
                    for enclosure in entry.enclosures:
                        if enclosure.type.startswith('audio/'):
                            audio_url = enclosure.href
                            break
                
                if audio_url:
                    episode = PodcastEpisode(
                        podcast_id=podcast.id,
                        title=entry.title,
                        description=entry.get('description', ''),
                        audio_url=audio_url,
                        episode_number=episodes_imported + 1,
                        published_date=datetime.utcnow()
                    )
                    
                    db.session.add(episode)
                    episodes_imported += 1
        
        # Update episode count
        podcast.total_episodes = episodes_imported
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': f'Podcast imported successfully with {episodes_imported} episodes',
            'podcast': podcast.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Error importing podcast: {e}")
        return jsonify({'error': 'Failed to import podcast'}), 500

@podcast_bp.route('/podcastindex/search', methods=['GET'])
def search_podcastindex():
    """Search podcasts using PodcastIndex API"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({'error': 'Search query required'}), 400
        
        # Note: You need to sign up for PodcastIndex API keys
        # For now, return mock data or implement if you have API keys
        api_key = current_app.config.get('PODCASTINDEX_API_KEY')
        api_secret = current_app.config.get('PODCASTINDEX_API_SECRET')
        
        if not api_key or not api_secret:
            # Return mock data for testing
            mock_results = [
                {
                    'id': 1,
                    'title': f'Podcast about {query}',
                    'author': 'Various Authors',
                    'description': f'A podcast discussing {query}',
                    'cover_image': 'https://picsum.photos/300/300',
                    'episode_count': 10
                },
                {
                    'id': 2,
                    'title': f'{query} Explained',
                    'author': 'Expert Host',
                    'description': f'Learn all about {query}',
                    'cover_image': 'https://picsum.photos/300/300',
                    'episode_count': 25
                }
            ]
            
            return jsonify({
                'success': True,
                'query': query,
                'results': mock_results,
                'note': 'Using mock data. Sign up for PodcastIndex API keys for real results.'
            }), 200
        
        # If you have API keys, uncomment and use this:
        """
        import time
        import hashlib
        import hmac
        
        # PodcastIndex requires authentication headers
        api_header_time = str(int(time.time()))
        data_to_hash = api_key + api_secret + api_header_time
        sha1_hash = hashlib.sha1(data_to_hash.encode()).hexdigest()
        
        headers = {
            'X-Auth-Date': api_header_time,
            'X-Auth-Key': api_key,
            'Authorization': sha1_hash,
            'User-Agent': 'MelodioPodcastApp/1.0'
        }
        
        params = {
            'q': query,
            'max': 10
        }
        
        response = requests.get(
            f"{PODCASTINDEX_API}/search/byterm",
            params=params,
            headers=headers
        )
        
        if response.status_code == 200:
            data = response.json()
            # Process results...
        """
        
    except Exception as e:
        current_app.logger.error(f"Error searching PodcastIndex: {e}")
        return jsonify({'error': 'Search failed'}), 500

@podcast_bp.route('/podcasts/recently-played', methods=['GET'])
@jwt_required()
def get_recently_played_podcasts():
    """Get user's recently played podcast episodes"""
    try:
        user_id = get_jwt_identity()['id']
        limit = request.args.get('limit', 20, type=int)
        
        recent_plays = RecentlyPlayed.query.filter_by(
            user_id=user_id
        ).filter(
            RecentlyPlayed.episode_id.isnot(None)
        ).order_by(
            RecentlyPlayed.played_at.desc()
        ).limit(limit).all()
        
        episodes = []
        for play in recent_plays:
            if play.played_episode:
                episode_data = play.played_episode.to_dict()
                episode_data['played_at'] = play.played_at.isoformat()
                episode_data['progress'] = play.progress
                
                # Include podcast info
                if play.played_episode.podcast_show:
                    episode_data['podcast'] = play.played_episode.podcast_show.to_dict()
                
                episodes.append(episode_data)
        
        return jsonify({
            'success': True,
            'episodes': episodes
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Error fetching recently played podcasts: {e}")
        return jsonify({'error': 'Failed to fetch recently played episodes'}), 500
    
