# test_imports.py
import sys
sys.path.insert(0, '.')

print("Testing imports...")

# Test 1: Can we import models?
try:
    from models import db, User
    print("✅ Successfully imported models")
except Exception as e:
    print(f"❌ Failed to import models: {e}")

# Test 2: Can we create app?
try:
    from app import create_app
    app = create_app()
    print("✅ Successfully created app")
    
    with app.app_context():
        print("✅ App context works")
        print(f"✅ Database engine: {db.engine}")
        
        # Try a simple query
        count = db.session.query(User).count()
        print(f"✅ User count: {count}")
        
except Exception as e:
    print(f"❌ Failed to create app: {e}")

print("\n🎉 Test completed!")