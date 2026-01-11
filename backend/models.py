from operator import index
from unittest import result
from flask_sqlalchemy import SQLAlchemy
# from app import db
from datetime import datetime,timedelta
from werkzeug.security import generate_password_hash,check_password_hash
from extensions import db

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    username = db.Column(db.String(80), nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    is_active = db.Column(db.Boolean, default=True)
    email_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    last_password_change = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Password reset fields
    reset_token = db.Column(db.String(100))
    reset_token_expiry = db.Column(db.DateTime)
    
    # Relationships
    playlists = db.relationship('Playlist', backref='owner', lazy=True, cascade='all, delete-orphan')
    recently_plays = db.relationship('RecentlyPlayed', backref='user', lazy=True, cascade='all, delete-orphan')
    blacklisted_tokens = db.relationship('TokenBlacklist', backref='user', lazy=True)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
        self.last_password_change = datetime.utcnow()
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def generate_reset_token(self):
        """Generate password reset token"""
        import secrets
        self.reset_token = secrets.token_urlsafe(32)
        self.reset_token_expiry = datetime.utcnow() + timedelta(hours=24)
        return self.reset_token
    
    def verify_reset_token(self, token):
        """Verify password reset token"""
        if self.reset_token != token:
            return False
        if self.reset_token_expiry < datetime.utcnow():
            return False
        return True
    
    def clear_reset_token(self):
        """Clear reset token after use"""
        self.reset_token = None
        self.reset_token_expiry = None
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'username': self.username,
            'is_admin': self.is_admin,
            'is_active': self.is_active,
            'email_verified': self.email_verified,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None
        }
    
    def to_private_dict(self):
        """Return user data without sensitive information"""
        return {
            'id': self.id,
            'email': self.email,
            'username': self.username,
            'is_admin': self.is_admin,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        
class Track(db.Model):
    __tablename__='tracks'
    
    id=db.Column(db.Integer,primary_key=True)
    title=db.Column(db.String(200),nullable=False,index=True)
    artist=db.Column(db.String(150),nullable=False,index=True)
    album=db.Column(db.String(200))
    genre=db.Column(db.String(50))
    duration=db.Column(db.Integer) #in seconds
    audio_url=db.Column(db.String(500),nullable=False)
    cover_image=db.Column(db.String(500))
    play_count=db.Column(db.Integer,default=0)
    likes=db.Column(db.Integer,default=0)
    created_at=db.Column(db.DateTime,default=datetime.utcnow)
    updated_at=db.Column(db.DateTime,default=datetime.utcnow,onupdate=datetime.utcnow)
    
    #relationships
    # playlist_tracks=db.relationship('PlaylistTrack',backref='track',lazy=True,cascade='all,delete-orphan')
    playlist_tracks=db.relationship('PlaylistTrack',backref='track',lazy=True)
    # recent_play=db.relationship('RecentlyPlayed',backref='played_track',lazy=True,cascade='all,delete-orphan')
    
    def search_score(self, search_words):
        """Calculate relevance score for search"""
        score = 0
        title = self.title.lower() if self.title else ""
        artist = self.artist.lower() if self.artist else ""
        genre = self.genre.lower() if self.genre else ""
        
        for word in search_words:
            word_lower = word.lower()
            if word_lower in title:
                score += 3  # Title match is most important
            if word_lower in artist:
                score += 2  # Artist match is important
            if word_lower in genre:
                score += 1  # Genre match is less important
        
        # Boost popular tracks
        score += min(self.play_count / 10000, 5) if self.play_count else 0
        
        return score
    
    def to_dict(self):
        return{
            'id':self.id,
            'title':self.title,
            'artist':self.artist,
            'album':self.album,
            'genre':self.genre,
            'duration':self.duration,
            'audio_url':self.audio_url,
            'cover_image':self.cover_image,
            'play_count':self.play_count,
            'likes':self.likes,
            'created_at':self.created_at.isoformat() if self.created_at else None
        }
    
    def get_stream_url(self):
        """Get streaming URL for the track"""
        return f"/api/music/stream/{self.id}"
    
    def get_cover_url(self):
        """Get cover image URL or default"""
        if self.cover_image:
            return self.cover_image
        # Return default music icon
        return "https://cdn-icons-png.flaticon.com/512/727/727245.png"
     
class Podcast(db.Model):
    __tablename__ = 'podcasts'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False,index=True)
    author = db.Column(db.String(150), nullable=False,index=True)
    description = db.Column(db.Text)
    cover_image = db.Column(db.String(500))
    category = db.Column(db.String(100))
    total_episodes=db.Column(db.Integer,default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at=db.Column(db.DateTime,default=datetime.utcnow,onupdate=datetime.utcnow)
    
    # Relationships
    episodes = db.relationship('PodcastEpisode', backref='podcast_show', lazy=True,cascade='all,delete-orphan')

    def search_score(self, search_words):
        """Calculate relevance score for search"""
        score = 0
        title = self.title.lower() if self.title else ""
        author = self.author.lower() if self.author else ""
        category = self.category.lower() if self.category else ""
        description = self.description.lower() if self.description else ""
        
        for word in search_words:
            word_lower = word.lower()
            if word_lower in title:
                score += 3
            if word_lower in author:
                score += 2
            if word_lower in category:
                score += 2
            if word_lower in description:
                score += 1
        
        # Boost podcasts with more episodes
        score += min(self.total_episodes / 10, 5) if self.total_episodes else 0
        
        return score

    def to_dict(self):
        return{
            'id':self.id,
            'title':self.title,
            'author':self.author,
            'description':self.description,
            'cover_image':self.cover_image,
            'category':self.category,
            'total_episodes':self.total_episodes,
            'created_at':self.created_at.isoformat() if self.created_at else None
        }
        
    def get_recent_episodes(self, limit=5):
        """Get recent episodes"""
        return PodcastEpisode.query.filter_by(
            podcast_id=self.id
        ).order_by(
            PodcastEpisode.published_date.desc()
        ).limit(limit).all()
    
class PodcastEpisode(db.Model):
    __tablename__ = 'podcast_episodes'
    
    id = db.Column(db.Integer, primary_key=True)
    podcast_id = db.Column(db.Integer, db.ForeignKey('podcasts.id',ondelete='CASCADE'), nullable=False)
    title = db.Column(db.String(200), nullable=False,index=True)
    description = db.Column(db.Text)
    duration = db.Column(db.Integer)  # in seconds
    audio_url = db.Column(db.String(500), nullable=False)
    episode_number = db.Column(db.Integer)
    published_date = db.Column(db.DateTime, default=datetime.utcnow)

    # recent_plays=db.relationship('RecentlyPlayed',backref='played_episode',lazy=True,cascade='all,delete-orphan')
    
    def to_dict(self):
        return{
            'id':self.id,
            'podcast_id':self.podcast_id,
            'title':self.title,
            'description':self.description,
            'duration':self.duration,
            'audio_url':self.audio_url,
            'episode_number':self.episode_number,
            'published_date':self.published_date.isoformat() if self.published_date else None
        }

# ========== EPISODE MODEL ==========
class Episode(db.Model):
    __tablename__ = 'episodes'
    
    id = db.Column(db.Integer, primary_key=True)
    podcast_id = db.Column(db.Integer, db.ForeignKey('podcasts.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    duration = db.Column(db.Integer)  # in seconds
    file_path = db.Column(db.String(500))
    episode_number = db.Column(db.Integer)
    publish_date = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    # recently_played = db.relationship('RecentlyPlayed', backref='episode', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'podcast_id': self.podcast_id,
            'title': self.title,
            'description': self.description,
            'duration': self.duration,
            'episode_number': self.episode_number,
            'publish_date': self.publish_date.isoformat() if self.publish_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Playlist(db.Model):
    __tablename__ = 'playlists'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id',ondelete='CASCADE'), nullable=False)
    name = db.Column(db.String(150), nullable=False,index=True)
    description = db.Column(db.Text)
    is_public = db.Column(db.Boolean, default=True)
    cover_image=db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at=db.Column(db.DateTime,default=datetime.utcnow,onupdate=datetime.utcnow)
    
    # Relationships
    tracks = db.relationship('PlaylistTrack', backref='playlist', lazy=True,cascade='all,delete-orphan')
    
    def to_dict(self):
        return{
            'id':self.id,
            'user_id':self.user_id,
            'name':self.name,
            'description':self.description,
            'is_public':self.is_public,
            'cover_image':self.cover_image,
            'created_at':self.created_at.isoformat() if self.created_at else None,
            'track_count':len(self.tracks)
        }

class PlaylistTrack(db.Model):
    __tablename__ = 'playlist_tracks'
    
    id = db.Column(db.Integer, primary_key=True)
    playlist_id = db.Column(db.Integer, db.ForeignKey('playlists.id',ondelete='CASCADE'), nullable=False)
    track_id = db.Column(db.Integer, db.ForeignKey('tracks.id',ondelete='CASCADE'), nullable=False)
    added_at = db.Column(db.DateTime, default=datetime.utcnow)
    position = db.Column(db.Integer)
    
    #unique constraint to prevent duplicate tracks in same playlist
    __table_args__=(
        db.UniqueConstraint('playlist_id','track_id',name='unique_playlist_track'),
    )
    
    def to_dict(self):
        return{
            'id':self.id,
            'playlist_id':self.playlist_id,
            'track_id':self.track_id,
            'added_at':self.added_at,
            'position':self.position
        }

class RecentlyPlayed(db.Model):
    __tablename__ = 'recently_played'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id',ondelete='CASCADE'), nullable=False)
    track_id = db.Column(db.Integer, db.ForeignKey('tracks.id',ondelete='CASCADE'), nullable=True)
    episode_id = db.Column(db.Integer, db.ForeignKey('podcast_episodes.id'), nullable=True)
    played_at = db.Column(db.DateTime, default=datetime.utcnow,index=True)
    progress = db.Column(db.Integer, default=0)  # in seconds
    completed=db.Column(db.Boolean,default=False)
    total_duration = db.Column(db.Integer, default=0)  # in seconds
     
    #ensure either track_id or episode_id is set,but not both
    __table_args__=(
      db.CheckConstraint('(track_id IS NOT NULL AND episode_id IS NULL) OR (track_id IS NULL AND episode_id IS NOT NULL)', name='check_track_or_episode'),
    )
    
    # user = db.relationship('User', backref='recently_played_items')
    track = db.relationship('Track', backref='recently_played_items')
    episode = db.relationship('PodcastEpisode', backref='recently_played_items')
    # played_track = db.relationship('Track', backref='recent_plays')
    # played_episode = db.relationship('PodcastEpisode', backref='recent_plays')
    # listener = db.relationship('User', backref='recent_plays')
    
    def to_dict(self):
        result={
            'id':self.id,
            'user_id':self.user_id,
            'track_id':self.track_id,
            'episode_id':self.episode_id,
            'played_at':self.played_at.isoformat() if self.played_at else None,
            'progress':self.progress,
            'completed':self.completed
        }
        
        # Include track/episode details
        if self.track:
            result['track'] = self.track.to_dict()
        if self.episode:
            result['episode'] = self.episode.to_dict()
            if self.episode.podcast_show:
                result['episode']['podcast'] = self.episode.podcast_show.to_dict()

        return result
        
    def calculate_progress_percentage(self):
        """Calculate progress percentage (0-100)"""
        if self.total_duration <= 0:
            return 0
        return min(100, int((self.progress / self.total_duration) * 100))
    
    def get_item_info(self):
        """Get the associated track or episode info"""
        if self.track_id and self.track:
            return {
                'type': 'track',
                'id': self.track.id,
                'title': self.track.title,
                'artist': self.track.artist,
                'cover_image': self.track.cover_image,
                'duration': self.track.duration,
                'audio_url': self.track.audio_url
            }
        elif self.episode_id and self.episode:
            return {
                'type': 'episode',
                'id': self.episode.id,
                'title': self.episode.title,
                'author': self.episode.podcast_show.author if self.episode.podcast_show else 'Unknown',
                'cover_image': self.episode.podcast_show.cover_image if self.episode.podcast_show else None,
                'duration': self.episode.duration,
                'audio_url': self.episode.audio_url
            }
        return None
    
    def mark_as_completed(self):
        """Mark as completed if progress is near the end"""
        if self.total_duration > 0 and self.progress >= (self.total_duration * 0.95):
            self.completed = True
        return self.completed
      
class TokenBlacklist(db.Model):
    """Model to store blacklisted JWT tokens"""
    __tablename__ = 'token_blacklist'
    
    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(36), nullable=False, index=True)
    token_type = db.Column(db.String(10), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    revoked_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime, nullable=False)
    
    def to_dict(self):
        return {
            'id': self.id,
            'jti': self.jti,
            'token_type': self.token_type,
            'user_id': self.user_id,
            'revoked_at': self.revoked_at.isoformat(),
            'expires_at': self.expires_at.isoformat()
        }

class UserSession(db.Model):
    """Model to track user sessions"""
    __tablename__ = 'user_sessions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    session_token = db.Column(db.String(500), nullable=False, unique=True)
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.Text)
    last_activity = db.Column(db.DateTime, default=datetime.utcnow)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    is_active = db.Column(db.Boolean, default=True)
    
    # Relationship
    user = db.relationship('User', backref=db.backref('sessions', lazy=True))
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'ip_address': self.ip_address,
            'last_activity': self.last_activity.isoformat() if self.last_activity else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'expires_at': self.expires_at.isoformat() if self.expires_at else None,
            'is_active': self.is_active
        }
     
class AudioTrack(db.Model):
    __tablename__ = 'audio_tracks'
    
    id = db.Column(db.String(36), primary_key=True)  # UUID as string
    title = db.Column(db.String(255), nullable=False)
    artist = db.Column(db.String(255))
    genre = db.Column(db.String(100))
    album = db.Column(db.String(255))
    year = db.Column(db.Integer)
    duration = db.Column(db.Integer, default=0)  # in seconds
    audio_url = db.Column(db.Text, nullable=False)
    file_size = db.Column(db.BigInteger)  # in bytes
    cover_image = db.Column(db.Text)
    play_count = db.Column(db.Integer, default=0)
    likes = db.Column(db.Integer, default=0)
    uploaded_by = db.Column(db.String(36))  # User ID who uploaded
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    updated_at = db.Column(db.DateTime, default=db.func.current_timestamp(), 
                          onupdate=db.func.current_timestamp())
    
    def __repr__(self):
        return f'<AudioTrack {self.id}: {self.title} - {self.artist}>'
    