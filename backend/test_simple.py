# test_simple.py
print("🧪 Testing basic imports...")

# Test 1: Can we import models?
try:
    from models import db, User
    print("✅ Models imported successfully")
    print(f"✅ db instance: {db}")
except Exception as e:
    print(f"❌ Models import failed: {e}")
    import traceback
    traceback.print_exc()

# Test 2: Can we import app?
try:
    from app import create_app
    print("✅ App imported successfully")
except Exception as e:
    print(f"❌ App import failed: {e}")

print("\n🎉 Basic import test completed!")