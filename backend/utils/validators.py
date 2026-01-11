"""
Input validation utilities
"""

import re

EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
USERNAME_REGEX = re.compile(r'^[a-zA-Z0-9._-]{3,50}$')

def validate_email(email):
    """Validate email format"""
    if not email or not isinstance(email, str):
        return False
    return bool(EMAIL_REGEX.match(email.strip().lower()))

def validate_username(username):
    """Validate username format"""
    if not username or not isinstance(username, str):
        return False
    return bool(USERNAME_REGEX.match(username.strip()))

def validate_password(password):
    """Validate password format"""
    if not password or not isinstance(password, str):
        return False
    if len(password) < 8:
        return False
    return True

def sanitize_string(input_string, max_length=255):
    """Sanitize and trim string input"""
    if not input_string:
        return ""
    
    # Remove leading/trailing whitespace
    sanitized = input_string.strip()
    
    # Limit length
    if len(sanitized) > max_length:
        sanitized = sanitized[:max_length]
    
    # Remove potentially dangerous characters (basic XSS protection)
    dangerous_patterns = ['<script>', 'javascript:', 'onload=', 'onerror=']
    for pattern in dangerous_patterns:
        sanitized = sanitized.replace(pattern, '')
    
    return sanitized

def validate_json_schema(data, schema):
    """Validate JSON data against a schema"""
    errors = []
    
    for field, rules in schema.items():
        if rules.get('required', False) and field not in data:
            errors.append(f"{field} is required")
            continue
        
        if field in data:
            value = data[field]
            
            # Type validation
            expected_type = rules.get('type')
            if expected_type and not isinstance(value, expected_type):
                errors.append(f"{field} must be {expected_type.__name__}")
            
            # Length validation for strings
            if isinstance(value, str):
                min_len = rules.get('min_length')
                max_len = rules.get('max_length')
                
                if min_len and len(value) < min_len:
                    errors.append(f"{field} must be at least {min_len} characters")
                
                if max_len and len(value) > max_len:
                    errors.append(f"{field} must be at most {max_len} characters")
            
            # Value validation
            if 'allowed' in rules and value not in rules['allowed']:
                errors.append(f"{field} must be one of {rules['allowed']}")
    
    return errors