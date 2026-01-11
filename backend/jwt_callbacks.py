"""
JWT callback functions for token management
"""

from flask_jwt_extended import verify_jwt_in_request, get_jwt
from datetime import datetime
from app import db
from models import TokenBlacklist

def token_in_blacklist_callback(jwt_header, jwt_payload):
    """Check if token is blacklisted"""
    jti = jwt_payload['jti']
    token = TokenBlacklist.query.filter_by(jti=jti).first()
    return token is not None

def user_identity_callback(identity):
    """Customize what gets stored in the JWT identity"""
    # This is already handled in our routes when creating tokens
    return identity

def user_lookup_callback(_jwt_header, jwt_data):
    """Lookup user from token"""
    from models import User
    
    identity = jwt_data["sub"]
    user = User.query.get(identity['id'])
    
    if not user or not user.is_active:
        return None
    
    return user

def add_claims_to_access_token(identity):
    """Add custom claims to access token"""
    return {
        'is_admin': identity.get('is_admin', False),
        'email_verified': identity.get('email_verified', False)
    }

def revoke_token(jti, token_type='access'):
    """Revoke a token by adding it to blacklist"""
    try:
        # Get user_id from token if possible
        verify_jwt_in_request()
        jwt_data = get_jwt()
        user_id = jwt_data.get('sub', {}).get('id')
        
        if not user_id:
            return False
        
        # Add to blacklist
        blacklisted_token = TokenBlacklist(
            jti=jti,
            token_type=token_type,
            user_id=user_id,
            expires_at=datetime.utcnow()
        )
        
        db.session.add(blacklisted_token)
        db.session.commit()
        
        return True
        
    except Exception as e:
        db.session.rollback()
        return False