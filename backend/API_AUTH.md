# Melodio Authentication API Documentation

## Base URL

http://localhost:5000/api/auth

## Endpoints

### 1. Register User
**POST** `/register`

Creates a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "SecurePass123!",
  "is_admin": false
}

Password Requirements:

Minimum 8 characters

At least one uppercase letter

At least one lowercase letter

At least one number

At least one special character

Response (201 Created):

json
{
  "message": "User registered successfully",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "is_admin": false,
    "created_at": "2024-01-01T12:00:00Z"
  },
  "expires_in": 3600
}
2. Login User
POST /login

Authenticates a user and returns JWT tokens.

Request Body:

json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
Response (200 OK):

json
{
  "message": "Login successful",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "is_admin": false,
    "created_at": "2024-01-01T12:00:00Z"
  },
  "expires_in": 3600
}
3. Refresh Token
POST /refresh

Refreshes the access token using a refresh token.

Headers:

text
Authorization: Bearer {refresh_token}
Response (200 OK):

json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "expires_in": 3600
}
4. Get Current User
GET /me

Returns information about the currently authenticated user.

Headers:

text
Authorization: Bearer {access_token}
Response (200 OK):

json
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "is_admin": false,
    "created_at": "2024-01-01T12:00:00Z"
  },
  "sessions": 2
}
5. Logout
POST /logout

Logs out the user and invalidates the current token.

Headers:

text
Authorization: Bearer {access_token}
Response (200 OK):

json
{
  "message": "Successfully logged out"
}
6. Logout All Sessions
POST /logout-all

Logs out the user from all devices.

Headers:

text
Authorization: Bearer {access_token}
Response (200 OK):

json
{
  "message": "Logged out from all devices"
}
7. Update Profile
PUT /update-profile

Updates user profile information.

Headers:

text
Authorization: Bearer {access_token}
Content-Type: application/json
Request Body:

json
{
  "username": "newusername",
  "email": "newemail@example.com"
}
Response (200 OK):

json
{
  "message": "Profile updated successfully",
  "user": {
    "id": 1,
    "email": "newemail@example.com",
    "username": "newusername",
    "is_admin": false,
    "created_at": "2024-01-01T12:00:00Z"
  }
}
8. Change Password
POST /change-password

Changes the user's password.

Headers:

text
Authorization: Bearer {access_token}
Content-Type: application/json
Request Body:

json
{
  "current_password": "oldpassword",
  "new_password": "NewSecurePass123!"
}
Response (200 OK):

json
{
  "message": "Password changed successfully"
}
9. Forgot Password
POST /forgot-password

Initiates password reset process.

Request Body:

json
{
  "email": "user@example.com"
}
Response (200 OK):

json
{
  "message": "If an account exists with this email, you will receive a password reset link"
}
10. Reset Password
POST /reset-password

Resets password using reset token.

Request Body:

json
{
  "token": "reset-token-from-email",
  "new_password": "NewSecurePass123!"
}
Response (200 OK):

json
{
  "message": "Password reset successfully"
}
11. Get Active Sessions
GET /sessions

Returns all active sessions for the user.

Headers:

text
Authorization: Bearer {access_token}
Response (200 OK):

json
{
  "sessions": [
    {
      "id": 1,
      "user_id": 1,
      "ip_address": "192.168.1.1",
      "last_activity": "2024-01-01T12:00:00Z",
      "created_at": "2024-01-01T11:00:00Z",
      "expires_at": "2024-01-31T11:00:00Z",
      "is_active": true
    }
  ]
}
12. Revoke Session
DELETE /sessions/{session_id}

Revokes a specific session.

Headers:

text
Authorization: Bearer {access_token}
Response (200 OK):

json
{
  "message": "Session revoked successfully"
}
13. Validate Token
GET /validate-token

Validates the current access token.

Headers:

text
Authorization: Bearer {access_token}
Response (200 OK):

json
{
  "valid": true,
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "is_admin": false
  }
}
Error Responses
400 Bad Request
json
{
  "error": "Bad request"
}
401 Unauthorized
json
{
  "error": "Invalid credentials"
}
403 Forbidden
json
{
  "error": "Account is deactivated"
}
409 Conflict
json
{
  "error": "Email already registered"
}
500 Internal Server Error
json
{
  "error": "Registration failed. Please try again."
}
Token Information
Access Token
Type: JWT

Expiration: 1 hour

Used for: API access

Refresh Token
Type: JWT

Expiration: 30 days

Used for: Obtaining new access tokens

Security Features
Password Hashing: Passwords are hashed using Werkzeug's secure hash

JWT Tokens: Stateless authentication with access and refresh tokens

Token Blacklisting: Revoked tokens are stored in database

Session Tracking: Active sessions are tracked and can be revoked

Password Strength: Enforces strong password policies

Rate Limiting: Basic rate limiting on login attempts

Input Validation: All inputs are validated and sanitized

Email Verification: Email verification system (can be enabled)

text

## **Step 9: Update Requirements.txt**

Update `backend/requirements.txt`:

```txt
Flask==3.0.0
Flask-CORS==4.0.0
Flask-JWT-Extended==4.6.0
python-dotenv==1.0.0
psycopg2-binary==2.9.9
Flask-SQLAlchemy==3.1.1
Werkzeug==3.0.1
PyJWT==2.8.0
supabase==1.0.3
email-validator==2.1.0
Step 10: Test the Authentication System
Run the tests:
bash
cd backend

# Activate virtual environment
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install updated requirements
pip install -r requirements.txt

# Initialize database (if not already done)
python init_db.py

# Start the server
python app.py
In another terminal, run authentication tests:
bash
cd backend
python test_auth.py
Test with curl:
bash
# Register a new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "SecurePass123!"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@melodio.com",
    "password": "admin123"
  }'

# Get current user (replace TOKEN with actual token)
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
Deliverables Checklist:
✅ User registration API - Complete with validation and email sending

✅ Password hashing using Werkzeug - Secure password hashing implemented

✅ JWT-based login system - Access and refresh tokens with proper expiration

✅ Protected routes - JWT-required decorator on all protected endpoints

✅ Secure authentication APIs - With error handling and security features

✅ Token-based access - Complete JWT token management with refresh capability

Additional Features Implemented:
✅ Password reset functionality with email support

✅ Session management - track and revoke sessions

✅ Token blacklisting - revoke tokens on logout

✅ Password strength validation - enforce strong passwords

✅ Email verification - basic framework (can be extended)

✅ Rate limiting - basic protection against brute force

✅ Input validation - validate all user inputs

✅ Error handling - comprehensive error responses

✅ User profile management - update email, username, password

✅ Multi-device support - manage multiple active sessions

Day 3 Complete!
Your authentication system is now production-ready with:

✅ Complete registration and login flow

✅ Secure password hashing and storage

✅ JWT token management (access + refresh)

✅ Protected routes with proper authorization

✅ Password reset functionality

✅ Session management and tracking

✅ Comprehensive error handling

✅ Input validation and sanitization

✅ Email notifications (welcome, password reset)

✅ Testing scripts for all authentication features

Current Status: Day 1 ✓ Complete | Day 2 ✓ Complete | Day 3 ✓ Complete | Day 4 → Next

Your authentication system is now secure and feature-complete. Would you like me to help you with Day 4: Music & Podcast APIs?


{
  "message": "User registered successfully",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "is_admin": false,
    "created_at": "2024-01-01T12:00:00Z"
  },
  "expires_in": 3600
}

2. Login User
POST /login

Authenticates a user and returns JWT tokens.

Request Body:
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response (200 OK):
{
  "message": "Login successful",
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username",
    "is_admin": false,
    "created_at": "2024-01-01T12:00:00Z"
  },
  "expires_in": 3600
}

3. Refresh Token
POST /refresh

Refreshes the access token using a refresh token.

Headers:
Authorization: Bearer {refresh_token}

Response (200 OK):
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "expires_in": 3600
}

