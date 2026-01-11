"""database initialization script for Melodio Music Streaming App
Run this script to create all tables in the database"""

import os
import sys

# CRITICAL: Set this BEFORE importing create_app
os.environ['INIT_DB'] = 'true'

print("🚀 Starting database initialization...")

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    
    # Initialize extensions with app
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    jwt.init_app(app)
    
    # ... all your JWT and route code ...
    
    # Health check endpoint
    @app.route('/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'healthy',
            'service': 'Melodio Backend API',
            'version': '1.0.0',
            'database': 'Connected' if db.engine else 'Disconnected'
        })
    
    # Test database connection endpoint
    @app.route('/api/test-db', methods=['GET'])
    def test_db_connection():
        try:
            db.session.execute('SELECT 1')
            return jsonify({
                'success': True,
                'message': 'Database connection successful'
            }), 200
        except Exception as e:
            logger.error(f"Database connection error: {e}")
            return jsonify({
                'success': False,
                'error': str(e),
                'message': 'Database connection failed'
            }), 500
    
    # Only import blueprints when not initializing database
    if not os.environ.get('INIT_DB'):
        from routes.auth import auth_bp
        app.register_blueprint(auth_bp, url_prefix='/api/auth')
    
    # ↓↓↓↓ CRITICAL: THIS LINE MUST EXIST ↓↓↓↓
    return app
    # ↑↑↑↑ CRITICAL: THIS LINE MUST EXIST ↑↑↑↑
    
# First, test if create_app works
print("1. Testing create_app()...")
try:
    from app import create_app, db
    from models import User
    
    app = create_app()
    
    if app is None:
        print("❌ ERROR: create_app() returned None!")
        print("   The function is missing 'return app'")
        print("   Please edit app.py and add 'return app' at the end of create_app()")
        sys.exit(1)
    else:
        print(f"✅ SUCCESS: create_app() returned {type(app)}")
        
except Exception as e:
    print(f"❌ Import error: {e}")
    print("   Check that:")
    print("   1. app.py exists and has 'def create_app():' function")
    print("   2. create_app() ends with 'return app'")
    print("   3. All required packages are installed")
    sys.exit(1)

def init_database():
    """initialize the database with all tables"""
    print("\n2. Initializing database...")
    
    app = create_app()
    
    with app.app_context():
        try:
            print("3. Creating database tables...")
            db.create_all()
            print('✅ All tables created successfully!')
            
            # Create a default admin user if no users exist
            if not User.query.first():
                admin_user = User(
                    email='admin@melodio.com',
                    username="admin",
                    is_admin=True
                )
                admin_user.set_password("admin123")
                
                db.session.add(admin_user)
                db.session.commit()
                print("✅ Default admin user created")
                print("   Email: admin@melodio.com")
                print("   Password: admin123")
            
            print("\n" + "="*50)
            print("DATABASE INITIALIZATION COMPLETE! 🎉")
            print("="*50)
            print("\n📊 Tables created:")
            print("   1. users - User accounts")
            print("   2. tracks - Music tracks")
            print("   3. podcasts - Podcast shows")
            print("   4. podcast_episodes - Podcast episodes")
            print("   5. playlists - User playlists")
            print("   6. playlist_tracks - Playlist track associations")
            print("   7. recently_played - User listening history")

        except Exception as e:
            print(f"❌ Error creating database: {e}")
            import traceback
            traceback.print_exc()
            sys.exit(1)

if __name__ == '__main__':
    init_database()