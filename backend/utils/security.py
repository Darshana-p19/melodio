"""
Security utilities for authentication
"""

import re
from datetime import datetime, timedelta
from flask import request, current_app
from werkzeug.security import generate_password_hash, check_password_hash
import hashlib

# Password requirements
PASSWORD_REQUIREMENTS = {
    'min_length': 8,
    'require_uppercase': False,
    'require_lowercase': True,
    'require_numbers': False,
    'require_special': False
}

def is_password_strong(password):
    """Check if password meets strength requirements"""
    errors = []
    
    if len(password) < PASSWORD_REQUIREMENTS['min_length']:
        errors.append(f"Minimum {PASSWORD_REQUIREMENTS['min_length']} characters")
    
    if PASSWORD_REQUIREMENTS['require_uppercase'] and not re.search(r'[A-Z]', password):
        errors.append("At least one uppercase letter")
    
    if PASSWORD_REQUIREMENTS['require_lowercase'] and not re.search(r'[a-z]', password):
        errors.append("At least one lowercase letter")
    
    if PASSWORD_REQUIREMENTS['require_numbers'] and not re.search(r'\d', password):
        errors.append("At least one number")
    
    if PASSWORD_REQUIREMENTS['require_special'] and not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
        errors.append("At least one special character")
    
    return {
        'valid': len(errors) == 0,
        'requirements': errors if errors else ['Password meets all requirements']
    }

def hash_password(password):
    """Hash a password using Werkzeug"""
    return generate_password_hash(password)

def verify_password(password_hash, password):
    """Verify a password against its hash"""
    return check_password_hash(password_hash, password)

def generate_secure_token(length=32):
    """Generate a secure random token"""
    import secrets
    return secrets.token_urlsafe(length)

def sanitize_input(input_string):
    """Basic input sanitization"""
    if not input_string:
        return ""
    
    # Remove potentially dangerous characters
    import html
    return html.escape(input_string.strip())

def log_failed_login_attempt(ip_address, email):
    """Log failed login attempts for security monitoring"""
    # In production, you might want to store this in a database
    # or use a dedicated security monitoring service
    current_app.logger.warning(
        f"Failed login attempt - IP: {ip_address}, Email: {email}, Time: {datetime.utcnow()}"
    )
    
    # Could implement rate limiting here
    # Example: Block IP after 5 failed attempts in 15 minutes

def check_rate_limit(ip_address, action, max_attempts=5, window_minutes=15):
    """Simple rate limiting check"""
    # This is a simplified version
    # In production, use Redis or similar for distributed rate limiting
    cache_key = f"rate_limit:{action}:{ip_address}"
    
    # Implementation would depend on your caching system
    # For now, return True (allow) - implement properly in production
    return True

def get_client_fingerprint():
    """Generate a fingerprint for the client device"""
    user_agent = request.headers.get('User-Agent', '')
    accept_language = request.headers.get('Accept-Language', '')
    accept_encoding = request.headers.get('Accept-Encoding', '')
    
    fingerprint_string = f"{user_agent}{accept_language}{accept_encoding}"
    return hashlib.sha256(fingerprint_string.encode()).hexdigest()[:16]