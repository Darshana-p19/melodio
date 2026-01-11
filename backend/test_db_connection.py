# test_db_connection.py - FIXED VERSION
import sys
sys.path.insert(0, '.')

from app import create_app
from sqlalchemy import text

app = create_app()

print("Testing Database Connection...")

with app.app_context():
    from models import db
    try:
        # Test connection
        db.session.execute(text('SELECT 1'))
        print("✅ Database connection: SUCCESS")
        
        # Get tables
        from sqlalchemy import inspect
        inspector = inspect(db.engine)
        tables = inspector.get_table_names()
        
        print(f"📊 Tables in database: {len(tables)}")
        print("Available tables:")
        for table in tables:
            print(f"  - {table}")
            
        # Test User model
        from models import User
        users = User.query.all()
        print(f"\n👤 Testing User model...")
        print(f"Total users: {len(users)}")
        if users:
            print(f"First user: {users[0].username} ({users[0].email})")
            
    except Exception as e:
        print(f"❌ Database connection: FAILED")
        print(f"   Error: {e}")