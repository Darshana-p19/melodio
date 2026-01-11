from flask import Blueprint, request, jsonify, current_app
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db
from flask_jwt_extended import (
    create_access_token, 
    create_refresh_token,
    jwt_required, 
    get_jwt_identity,
    get_jwt,
    current_user,
    verify_jwt_in_request
)
from datetime import datetime, timedelta
import re
from flask_sqlalchemy import SQLAlchemy
from models import User, TokenBlacklist, UserSession
from utils.email import send_password_reset_email, send_welcome_email
from utils.validators import validate_email, validate_password
from utils.security import is_password_strong, log_failed_login_attempt
import uuid
import logging

auth_bp = Blueprint('auth', __name__)
logger=logging.getLogger()
# Email validation regex
EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')

def get_client_info():
    """Extract client information from request"""
    return {
        'ip': request.remote_addr,
        'user_agent': request.headers.get('User-Agent', ''),
        'timestamp': datetime.utcnow()
    }

@auth_bp.route('/register', methods=['POST'])
def register():
    """User registration endpoint"""
    try:
        # Import models INSIDE the function to avoid circular imports
        from models import User, UserSession,db
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['email', 'username', 'password']
        for field in required_fields:
            if field not in data or not data[field].strip():
                return jsonify({'error': f'{field} is required'}), 400
        
        email = data['email'].strip().lower()
        username = data['username'].strip()
        password = data['password']
        
        # Validate email format
        if not EMAIL_REGEX.match(email):
            return jsonify({'error': 'Invalid email format'}), 400
        
        # Validate password strength
        from utils.security import is_password_strong
        password_validation = is_password_strong(password)
        if not password_validation['valid']:
            return jsonify({
                'error': 'Password is too weak',
                'requirements': password_validation['requirements']
            }), 400
        
        # Check if user already exists
        if User.query.filter_by(email=email).first():
            return jsonify({'error': 'Email already registered'}), 409
        
        if User.query.filter_by(username=username).first():
            return jsonify({'error': 'Username already taken'}), 409
        
        # Create new user
        user = User(
            email=email,
            username=username,
            is_admin=data.get('is_admin', False)
        )
        user.set_password(password)
        
        db.session.add(user)
        db.session.commit()
        
        # Send welcome email (optional)
        try:
            from utils.email import send_welcome_email
            send_welcome_email(user.email, user.username)
        except Exception as e:
            current_app.logger.warning(f"Failed to send welcome email: {e}")
        
        # Create tokens
        access_token = create_access_token(identity={
            'id': user.id,
            'email': user.email,
            'username': user.username,
            'is_admin': user.is_admin
        })
        
        refresh_token = create_refresh_token(identity={
            'id': user.id,
            'email': user.email
        })
        
        # Create user session
        client_info = get_client_info()
        session = UserSession(
            user_id=user.id,
            session_token=refresh_token,
            ip_address=client_info['ip'],
            user_agent=client_info['user_agent'],
            expires_at=datetime.utcnow() + current_app.config['JWT_REFRESH_TOKEN_EXPIRES']
        )
        db.session.add(session)
        db.session.commit()
        
        return jsonify({
            'message': 'User registered successfully',
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': user.to_private_dict(),
            'expires_in': int(current_app.config['JWT_ACCESS_TOKEN_EXPIRES'].total_seconds())
        }), 201
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Registration error: {e}")
        return jsonify({'error': 'Registration failed. Please try again.'}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email and password required'}), 400
        
        # Find user
        user = User.query.filter_by(email=email).first()
        
        if not user:
            logger.warning(f"Failed login attempt - IP: {request.remote_addr}, Email: {email}, Time: {datetime.utcnow()}")
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Check password
        if not user.check_password(password):
            logger.warning(f"Failed login attempt - IP: {request.remote_addr}, Email: {email}, Time: {datetime.utcnow()}")
            return jsonify({'error': 'Invalid credentials'}), 401
        
        # Check if user is active
        if not user.is_active:
            return jsonify({'error': 'Account is deactivated'}), 401
        
        # Update last login
        user.last_login = datetime.utcnow()
        db.session.commit()
        
        # Create access token
        access_token = create_access_token(
            identity={'id': user.id, 'email': user.email},
            additional_claims={'is_admin': user.is_admin}
        )
        
        # Create refresh token
        refresh_token = create_refresh_token(identity={'id': user.id, 'email': user.email})
        
        logger.info(f"Successful login - User: {user.email}, IP: {request.remote_addr}")
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'access_token': access_token,
            'refresh_token': refresh_token,
            'user': user.to_dict(),
            'is_admin': user.is_admin  # Make sure this is included
        }), 200
        
    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({'error': 'Login failed'}), 500

@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    """Refresh access token using refresh token"""
    try:
        from models import User, UserSession, db
        from flask_jwt_extended import get_jwt
        
        current_identity = get_jwt_identity()
        
        # Get the JWT claims
        claims = get_jwt()
        jti = claims['jti']
        
        # Debug: Print what we're looking for
        current_app.logger.debug(f"Looking for session with jti: {jti}")
        current_app.logger.debug(f"Current user ID: {current_identity['id']}")
        
        # Find active session for this user
        session = UserSession.query.filter_by(
            user_id=current_identity['id'],
            is_active=True
        ).first()
        
        if not session:
            current_app.logger.warning(f"No active session found for user {current_identity['id']}")
            return jsonify({'error': 'No active session found'}), 401
        
        # Verify the session hasn't expired
        if session.expires_at < datetime.utcnow():
            session.is_active = False
            db.session.commit()
            return jsonify({'error': 'Session expired'}), 401
        
        # Create new access token
        user = User.query.get(current_identity['id'])
        if not user or not user.is_active:
            return jsonify({'error': 'User not found or inactive'}), 401
        
        # Update session last activity
        session.last_activity = datetime.utcnow()
        db.session.commit()
        
        access_token = create_access_token(
            identity={
                'id': user.id,
                'email': user.email,
                'username': user.username,
                'is_admin': user.is_admin
            }
        )
        
        return jsonify({
            'access_token': access_token,
            'expires_in': int(current_app.config['JWT_ACCESS_TOKEN_EXPIRES'].total_seconds())
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Token refresh error: {e}", exc_info=True)
        return jsonify({'error': 'Token refresh failed'}), 500
    
@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    """Logout user and revoke tokens"""
    try:
        # Import INSIDE the function - CRITICAL!
        from models import TokenBlacklist, UserSession, db
        from datetime import datetime
        
        jti = get_jwt()['jti']
        user_id = get_jwt_identity()['id']
        
        # Debug info
        current_app.logger.debug(f"Logout - User ID: {user_id}, JTI: {jti}")
        
        # Add token to blacklist
        blacklisted_token = TokenBlacklist(
            jti=jti,
            token_type='access',
            user_id=user_id,
            expires_at=datetime.utcnow() + current_app.config['JWT_ACCESS_TOKEN_EXPIRES']
        )
        db.session.add(blacklisted_token)
        
        # Deactivate current session
        session = UserSession.query.filter_by(
            user_id=user_id,
            is_active=True
        ).order_by(UserSession.last_activity.desc()).first()
        
        if session:
            current_app.logger.debug(f"Deactivating session ID: {session.id}")
            session.is_active = False
        
        db.session.commit()
        
        current_app.logger.info(f"User {user_id} logged out successfully")
        return jsonify({'message': 'Successfully logged out'}), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Logout error: {e}", exc_info=True)
        return jsonify({'error': 'Logout failed'}), 500
    
@auth_bp.route('/logout-all', methods=['POST'])
@jwt_required()
def logout_all():
    """Logout from all devices"""
    try:
        user_id = get_jwt_identity()['id']
        
        # Deactivate all active sessions
        UserSession.query.filter_by(
            user_id=user_id,
            is_active=True
        ).update({'is_active': False})
        
        db.session.commit()
        
        return jsonify({'message': 'Logged out from all devices'}), 200
        
    except Exception as e:
        current_app.logger.error(f"Logout all error: {e}")
        return jsonify({'error': 'Logout failed'}), 500

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current user information"""
    try:
        user_id = get_jwt_identity()['id']
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({
            'user': user.to_private_dict(),
            'sessions': len([s for s in user.sessions if s.is_active])
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Get user error: {e}")
        return jsonify({'error': 'Failed to get user information'}), 500

@auth_bp.route('/update-profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update user profile"""
    try:
        user_id = get_jwt_identity()['id']
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        
        # Update username if provided
        if 'username' in data and data['username']:
            new_username = data['username'].strip()
            if new_username != user.username:
                # Check if username is taken
                existing_user = User.query.filter_by(username=new_username).first()
                if existing_user and existing_user.id != user.id:
                    return jsonify({'error': 'Username already taken'}), 409
                user.username = new_username
        
        # Update email if provided
        if 'email' in data and data['email']:
            new_email = data['email'].strip().lower()
            if new_email != user.email:
                if not EMAIL_REGEX.match(new_email):
                    return jsonify({'error': 'Invalid email format'}), 400
                
                # Check if email is taken
                existing_user = User.query.filter_by(email=new_email).first()
                if existing_user and existing_user.id != user.id:
                    return jsonify({'error': 'Email already registered'}), 409
                
                user.email = new_email
                user.email_verified = False
        
        db.session.commit()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': user.to_private_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Update profile error: {e}")
        return jsonify({'error': 'Failed to update profile'}), 500

@auth_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    """Change user password"""
    try:
        user_id = get_jwt_identity()['id']
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        
        if 'current_password' not in data or 'new_password' not in data:
            return jsonify({'error': 'Current password and new password are required'}), 400
        
        # Verify current password
        if not user.check_password(data['current_password']):
            return jsonify({'error': 'Current password is incorrect'}), 401
        
        # Validate new password strength
        password_validation = is_password_strong(data['new_password'])
        if not password_validation['valid']:
            return jsonify({
                'error': 'New password is too weak',
                'requirements': password_validation['requirements']
            }), 400
        
        # Update password
        user.set_password(data['new_password'])
        
        # Logout from all other devices (optional security measure)
        UserSession.query.filter_by(
            user_id=user_id,
            is_active=True
        ).update({'is_active': False})
        
        db.session.commit()
        
        return jsonify({'message': 'Password changed successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Change password error: {e}")
        return jsonify({'error': 'Failed to change password'}), 500

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    """Request password reset"""
    try:
        data = request.get_json()
        
        if 'email' not in data or not data['email']:
            return jsonify({'error': 'Email is required'}), 400
        
        email = data['email'].strip().lower()
        user = User.query.filter_by(email=email).first()
        
        if user:
            # Generate reset token
            reset_token = user.generate_reset_token()
            db.session.commit()
            
            # Send reset email
            try:
                send_password_reset_email(user.email, user.username, reset_token)
            except Exception as e:
                current_app.logger.error(f"Failed to send reset email: {e}")
                return jsonify({'error': 'Failed to send reset email'}), 500
        
        # Always return success to prevent email enumeration
        return jsonify({
            'message': 'If an account exists with this email, you will receive a password reset link'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Forgot password error: {e}")
        return jsonify({'error': 'Failed to process request'}), 500

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Reset password using token"""
    try:
        data = request.get_json()
        
        required_fields = ['token', 'new_password']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({'error': f'{field} is required'}), 400
        
        reset_token = data['token']
        new_password = data['new_password']
        
        # Find user with valid reset token
        user = User.query.filter_by(reset_token=reset_token).first()
        
        if not user:
            return jsonify({'error': 'Invalid or expired reset token'}), 400
        
        if not user.verify_reset_token(reset_token):
            return jsonify({'error': 'Invalid or expired reset token'}), 400
        
        # Validate new password strength
        password_validation = is_password_strong(new_password)
        if not password_validation['valid']:
            return jsonify({
                'error': 'New password is too weak',
                'requirements': password_validation['requirements']
            }), 400
        
        # Update password and clear reset token
        user.set_password(new_password)
        user.clear_reset_token()
        
        # Logout from all devices
        UserSession.query.filter_by(
            user_id=user.id,
            is_active=True
        ).update({'is_active': False})
        
        db.session.commit()
        
        return jsonify({'message': 'Password reset successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Reset password error: {e}")
        return jsonify({'error': 'Failed to reset password'}), 500

@auth_bp.route('/sessions', methods=['GET'])
@jwt_required()
def get_sessions():
    """Get user's active sessions"""
    try:
        user_id = get_jwt_identity()['id']
        
        sessions = UserSession.query.filter_by(
            user_id=user_id,
            is_active=True
        ).order_by(UserSession.last_activity.desc()).all()
        
        return jsonify({
            'sessions': [session.to_dict() for session in sessions]
        }), 200
        
    except Exception as e:
        current_app.logger.error(f"Get sessions error: {e}")
        return jsonify({'error': 'Failed to get sessions'}), 500

@auth_bp.route('/sessions/<int:session_id>', methods=['DELETE'])
@jwt_required()
def revoke_session(session_id):
    """Revoke a specific session"""
    try:
        user_id = get_jwt_identity()['id']
        
        session = UserSession.query.filter_by(
            id=session_id,
            user_id=user_id
        ).first()
        
        if not session:
            return jsonify({'error': 'Session not found'}), 404
        
        session.is_active = False
        db.session.commit()
        
        return jsonify({'message': 'Session revoked successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        current_app.logger.error(f"Revoke session error: {e}")
        return jsonify({'error': 'Failed to revoke session'}), 500

@auth_bp.route('/validate-token', methods=['GET'])
@jwt_required()
def validate_token():
    """Validate JWT token"""
    return jsonify({
        'valid': True,
        'user': get_jwt_identity()
    }), 200

# Error handlers
@auth_bp.errorhandler(400)
def bad_request(error):
    return jsonify({'error': 'Bad request'}), 400

@auth_bp.errorhandler(401)
def unauthorized(error):
    return jsonify({'error': 'Unauthorized'}), 401

@auth_bp.errorhandler(403)
def forbidden(error):
    return jsonify({'error': 'Forbidden'}), 403

@auth_bp.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404
    # current_user=get_jwt_identity()
    # return jsonify(logged_in_as=current_user),200
    