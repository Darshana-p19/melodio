import os
from dotenv import load_dotenv
from datetime import datetime,timedelta

load_dotenv()

class Config:
    SECRET_KEY=os.environ.get('SECRET_KEY')
    JWT_SECRET_KEY=os.environ.get('JWT_SECRET_KEY')

     # JWT Configuration
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
    JWT_TOKEN_LOCATION = ['headers']
    JWT_HEADER_NAME = 'Authorization'
    JWT_HEADER_TYPE = 'Bearer'
    JWT_BLACKLIST_ENABLED = True
    JWT_BLACKLIST_TOKEN_CHECKS = ['access', 'refresh']

    #supabase configuration
    SUPABASE_URL=os.environ.get('SUPABASE_URL')
    SUPABASE_KEY=os.environ.get('SUPABASE_KEY')
    SUPABASE_STORAGE_BUCKET=os.environ.get('SUPABASE_STORAGE_BUCKET','audio-files')

    #database configuration
    SQLALCHEMY_DATABASE_URI=os.environ.get('DATABASE_URL')
    SQLALCHEMY_TRACK_MODIFICATIONS=False

    #cors settings
    CORS_HEADERS='Content-Type'

    #file upload settings
    MAX_CONTENT_LENGTH=100*1024*1024  #100MB max file size
    ALLOWED_EXTENSIONS={'mp3','wav','m4a','ogg','flac'}

     # Security settings
    SECURITY_PASSWORD_SALT = os.environ.get('SECURITY_PASSWORD_SALT') or 'password-salt'
    
    # Email settings (for password reset)
    MAIL_SERVER = os.environ.get('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.environ.get('MAIL_PORT', 587))
    MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', 'true').lower() in ['true', '1', 't']
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME')
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD')
    MAIL_DEFAULT_SENDER = os.environ.get('MAIL_DEFAULT_SENDER', 'noreply@melodio.com')
    
# import os
# from datetime import timedelta

# class Config:
#     # Security
#     SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
#     JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'jwt-secret-key-change-in-production'
    
#     # JWT Configuration
#     JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
#     JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
#     JWT_TOKEN_LOCATION = ['headers']
#     JWT_HEADER_NAME = 'Authorization'
#     JWT_HEADER_TYPE = 'Bearer'
#     JWT_BLACKLIST_ENABLED = True
#     JWT_BLACKLIST_TOKEN_CHECKS = ['access', 'refresh']
    
#     # Database
#     SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///melodio.db'
#     SQLALCHEMY_TRACK_MODIFICATIONS = False
#     SQLALCHEMY_ENGINE_OPTIONS = {
#         'pool_recycle': 300,
#         'pool_pre_ping': True,
#     }
    
#     # Rate Limiting
#     RATELIMIT_DEFAULT = "100 per minute"
#     RATELIMIT_STORAGE_URL = "memory://"
    
#     # File Upload
#     MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50MB
#     UPLOAD_FOLDER = '/tmp/uploads'
#     ALLOWED_EXTENSIONS = {'mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'jpg', 'jpeg', 'png', 'gif'}
    
#     # CORS
#     CORS_ORIGINS = os.environ.get('CORS_ORIGINS', 'http://localhost:5173,http://localhost:3000').split(',')
    
#     # Logging
#     LOG_LEVEL = os.environ.get('LOG_LEVEL', 'INFO')
    
#     # Production Settings
#     PREFERRED_URL_SCHEME = 'https'
#     SERVER_NAME = os.environ.get('SERVER_NAME')
    
#     @staticmethod
#     def init_app(app):
#         pass

# class DevelopmentConfig(Config):
#     DEBUG = True
#     SQLALCHEMY_ECHO = False

# class TestingConfig(Config):
#     TESTING = True
#     SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'

# class ProductionConfig(Config):
#     DEBUG = False
    
#     # Production security
#     SESSION_COOKIE_SECURE = True
#     SESSION_COOKIE_HTTPONLY = True
#     SESSION_COOKIE_SAMESITE = 'Lax'
    
#     # Remember to set these in production environment
#     SECRET_KEY = os.environ['SECRET_KEY']
#     JWT_SECRET_KEY = os.environ['JWT_SECRET_KEY']
    
#     # Database pool for production
#     SQLALCHEMY_ENGINE_OPTIONS = {
#         'pool_size': 10,
#         'max_overflow': 20,
#         'pool_recycle': 300,
#         'pool_pre_ping': True,
#         'pool_timeout': 30,
#     }

# config = {
#     'development': DevelopmentConfig,
#     'testing': TestingConfig,
#     'production': ProductionConfig,
#     'default': DevelopmentConfig
# }