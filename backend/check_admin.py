# check_admin.py
from app import create_app
from models import User, db

app = create_app()
with app.app_context():
    # Check if admin exists
    admin = User.query.filter_by(email='admin@example.com').first()
    if admin:
        print(f"Admin user found:")
        print(f"  Email: {admin.email}")
        print(f"  Username: {admin.username}")
        print(f"  Is Admin: {admin.is_admin}")
        print(f"  Is Active: {admin.is_active}")
        
        # Check password
        test_password = 'admin123'
        if admin.check_password(test_password):
            print("✓ Password 'admin123' is correct")
        else:
            print("✗ Password 'admin123' is incorrect")
            print(f"  You might need to reset the password")
            # Reset password
            admin.set_password('admin123')
            db.session.commit()
            print("  Password reset to 'admin123'")
    else:
        print("Admin user not found! Creating one...")
        admin = User(
            email='admin@example.com',
            username='admin',
            is_admin=True,
            is_active=True
        )
        admin.set_password('admin123')
        db.session.add(admin)
        db.session.commit()
        print("Admin user created successfully!")