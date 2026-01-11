# debug_app.py
import sys
print("🔍 Debugging create_app() issue...")

# Try to import app module
try:
    import app
    print("✅ app module imported")
    
    # Check if create_app exists
    if hasattr(app, 'create_app'):
        print("✅ create_app function exists")
        
        # Try to call it
        result = app.create_app()
        print(f"✅ create_app() returned: {result}")
        print(f"   Type: {type(result)}")
        
        if result is None:
            print("❌ PROBLEM: create_app() returned None!")
            print("\n📋 Common causes:")
            print("   1. Missing 'return app' at end of create_app()")
            print("   2. Error inside create_app() causing early return")
            print("   3. Circular imports")
            
            # Let's check the source code
            import inspect
            source = inspect.getsource(app.create_app)
            lines = source.split('\n')
            
            print("\n🔍 Checking create_app() function...")
            for i, line in enumerate(lines, 1):
                if 'return' in line:
                    print(f"   Line {i}: {line.strip()}")
                    
            # Check last line
            if lines and 'return' not in lines[-1]:
                print(f"\n⚠️  Last line doesn't have return: {lines[-1].strip()}")
                
        else:
            print("✅ create_app() returns Flask app correctly")
            print(f"   App name: {result.name}")
            
    else:
        print("❌ create_app() function not found in app module")
        
except ImportError as e:
    print(f"❌ Cannot import app module: {e}")
except Exception as e:
    print(f"❌ Unexpected error: {e}")
    import traceback
    traceback.print_exc()