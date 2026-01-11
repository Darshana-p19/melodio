# Music & Podcast API Documentation

## Base URLs
- Music: `http://localhost:5000/api/music`
- Podcast: `http://localhost:5000/api/podcast`

## Music Endpoints

### 1. Get All Tracks
**GET** `/tracks`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `per_page` (optional): Items per page (default: 20)
- `genre` (optional): Filter by genre
- `artist` (optional): Filter by artist
- `album` (optional): Filter by album
- `sort_by` (optional): Sort by `title`, `artist`, `play_count`, `likes`, `created_at` (default)
- `sort_order` (optional): `asc` or `desc` (default: `desc`)

**Response:**
```json
{
  "success": true,
  "tracks": [
    {
      "id": 1,
      "title": "Blinding Lights",
      "artist": "The Weeknd",
      "album": "After Hours",
      "genre": "Pop",
      "duration": 200,
      "audio_url": "https://example.com/audio1.mp3",
      "cover_image": "https://picsum.photos/300/300",
      "play_count": 1000,
      "likes": 500,
      "created_at": "2024-01-01T12:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total_pages": 5,
    "total_items": 100,
    "has_next": true,
    "has_prev": false
  }
}