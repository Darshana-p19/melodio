# Melodio Database Schema Documentation

## Overview
This document describes the database schema for the Melodio Music Streaming application.

## Tables

### 1. users
Stores user account information.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique user identifier |
| email | VARCHAR(120) | User email (unique) |
| username | VARCHAR(80) | Display name |
| password_hash | VARCHAR(256) | Hashed password |
| is_admin | BOOLEAN | Admin privileges |
| created_at | TIMESTAMP | Account creation time |
| last_login | TIMESTAMP | Last login time |

### 2. tracks
Stores music track information.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique track identifier |
| title | VARCHAR(200) | Track title |
| artist | VARCHAR(150) | Artist name |
| album | VARCHAR(200) | Album name |
| genre | VARCHAR(50) | Music genre |
| duration | INTEGER | Duration in seconds |
| audio_url | VARCHAR(500) | Audio file URL |
| cover_image | VARCHAR(500) | Cover image URL |
| play_count | INTEGER | Total play count |
| likes | INTEGER | Number of likes |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### 3. podcasts
Stores podcast show information.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique podcast identifier |
| title | VARCHAR(200) | Podcast title |
| author | VARCHAR(150) | Author/creator |
| description | TEXT | Podcast description |
| cover_image | VARCHAR(500) | Cover image URL |
| category | VARCHAR(100) | Category/topic |
| total_episodes | INTEGER | Total number of episodes |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### 4. podcast_episodes
Stores individual podcast episodes.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique episode identifier |
| podcast_id | INTEGER (FK) | Reference to podcasts.id |
| title | VARCHAR(200) | Episode title |
| description | TEXT | Episode description |
| duration | INTEGER | Duration in seconds |
| audio_url | VARCHAR(500) | Audio file URL |
| episode_number | INTEGER | Episode number in series |
| published_date | TIMESTAMP | Publication date |

### 5. playlists
Stores user playlists.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique playlist identifier |
| user_id | INTEGER (FK) | Reference to users.id |
| name | VARCHAR(150) | Playlist name |
| description | TEXT | Playlist description |
| is_public | BOOLEAN | Public/private flag |
| cover_image | VARCHAR(500) | Cover image URL |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### 6. playlist_tracks
Junction table for playlist-track relationships.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique identifier |
| playlist_id | INTEGER (FK) | Reference to playlists.id |
| track_id | INTEGER (FK) | Reference to tracks.id |
| added_at | TIMESTAMP | When track was added |
| position | INTEGER | Position in playlist |

### 7. recently_played
Stores user listening history.

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Unique identifier |
| user_id | INTEGER (FK) | Reference to users.id |
| track_id | INTEGER (FK) | Reference to tracks.id (nullable) |
| episode_id | INTEGER (FK) | Reference to podcast_episodes.id (nullable) |
| played_at | TIMESTAMP | When playback occurred |
| progress | INTEGER | Playback progress in seconds |
| completed | BOOLEAN | Whether playback completed |

## Relationships
