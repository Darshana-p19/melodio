# routes/podcast_simple.py
from flask import Blueprint, jsonify, request
import logging

logger = logging.getLogger(__name__)

podcast_bp = Blueprint('podcast', __name__)

# REAL-WORLD PODCAST DATA
real_world_podcasts = [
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
        "episodes": [
            {
                "id": 101,
                "title": "Episode #2000 - Elon Musk",
                "description": "Discussion about space, AI, and the future",
                "duration": 1800,
                "audio_url": "http://localhost:5000/api/podcast/stream/101",
                "published_date": "2024-01-01"
            }
        ]
    },
    {
        "id": 2,
        "title": "The Daily",
        "author": "The New York Times",
        "description": "Top stories from The New York Times",
        "category": "News",
        "cover_image": "https://upload.wikimedia.org/wikipedia/commons/7/77/The_Daily_Podcast_Logo.png",
        "total_episodes": 1500,
        "rating": 4.7,
        "likes": 850000,
        "episodes": [
            {
                "id": 201,
                "title": "The State of the Economy",
                "description": "Analysis of current economic trends",
                "duration": 1200,
                "audio_url": "http://localhost:5000/api/podcast/stream/201",
                "published_date": "2024-01-02"
            }
        ]
    },
    {
        "id": 3,
        "title": "Science Vs",
        "author": "Wendy Zukerman",
        "description": "Science tackles popular myths",
        "category": "Science",
        "cover_image": "https://images.squarespace-cdn.com/content/v1/5c90c2f74d546e27dc89d13b/1579131429181-8QPQ64S51XJ5IK6KK7HH/ScienceVs.jpg",
        "total_episodes": 200,
        "rating": 4.6,
        "likes": 450000
    },
    {
        "id": 4,
        "title": "Crime Junkie",
        "author": "Ashley Flowers",
        "description": "True crime stories",
        "category": "True Crime",
        "cover_image": "https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/49/c6/a4/49c6a4b9-5e99-dc7a-8582-5d3eb8e3b452/mza_12168793512549157267.png/1200x1200bb.jpg",
        "total_episodes": 500,
        "rating": 4.9,
        "likes": 1200000
    }
]

@podcast_bp.route('/', methods=['GET'])
def get_podcasts():
    """Get all podcasts - REAL WORLD DATA"""
    logger.info("🎙️ Serving real-world podcasts")
    
    return jsonify({
        'success': True,
        'count': len(real_world_podcasts),
        'podcasts': real_world_podcasts
    })

@podcast_bp.route('/<int:podcast_id>', methods=['GET'])
def get_podcast(podcast_id):
    """Get specific podcast"""
    podcast = next((p for p in real_world_podcasts if p['id'] == podcast_id), None)
    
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

@podcast_bp.route('/<int:podcast_id>/like', methods=['POST'])
def like_podcast(podcast_id):
    """Like/unlike a podcast"""
    podcast = next((p for p in real_world_podcasts if p['id'] == podcast_id), None)
    
    if podcast:
        podcast['likes'] += 1
        
        return jsonify({
            'success': True,
            'message': 'Podcast liked',
            'likes': podcast['likes'],
            'podcast_id': podcast_id
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Podcast not found'
        }), 404

@podcast_bp.route('/categories', methods=['GET'])
def get_categories():
    """Get all available categories"""
    categories = list(set(podcast['category'] for podcast in real_world_podcasts))
    
    return jsonify({
        'success': True,
        'categories': sorted(categories)
    })