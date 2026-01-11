"""
Utility functions for extracting audio metadata
"""

import os
from mutagen import File
from mutagen.mp3 import MP3
from mutagen.flac import FLAC
from mutagen.ogg import OggFileType
from mutagen.mp4 import MP4

def get_audio_metadata(file_path):
    """
    Extract metadata from audio file
    Supports: MP3, FLAC, OGG, M4A
    """
    try:
        audio = File(file_path)
        
        if audio is None:
            return {'duration': 0}
        
        metadata = {
            'duration': int(audio.info.length) if hasattr(audio.info, 'length') else 0
        }
        
        # Extract ID3 tags for MP3
        if isinstance(audio, MP3):
            if audio.tags:
                metadata.update({
                    'title': str(audio.tags.get('TIT2', [''])[0]),
                    'artist': str(audio.tags.get('TPE1', [''])[0]),
                    'album': str(audio.tags.get('TALB', [''])[0]),
                    'genre': str(audio.tags.get('TCON', [''])[0]),
                    'year': str(audio.tags.get('TDRC', [''])[0]),
                    'track_number': str(audio.tags.get('TRCK', [''])[0])
                })
        
        # Extract FLAC metadata
        elif isinstance(audio, FLAC):
            if audio.tags:
                metadata.update({
                    'title': audio.tags.get('title', [''])[0],
                    'artist': audio.tags.get('artist', [''])[0],
                    'album': audio.tags.get('album', [''])[0],
                    'genre': audio.tags.get('genre', [''])[0],
                    'date': audio.tags.get('date', [''])[0],
                    'tracknumber': audio.tags.get('tracknumber', [''])[0]
                })
        
        # Extract OGG metadata
        elif isinstance(audio, OggVorbis):
            if audio.tags:
                metadata.update({
                    'title': audio.tags.get('title', [''])[0],
                    'artist': audio.tags.get('artist', [''])[0],
                    'album': audio.tags.get('album', [''])[0],
                    'genre': audio.tags.get('genre', [''])[0],
                    'date': audio.tags.get('date', [''])[0],
                    'tracknumber': audio.tags.get('tracknumber', [''])[0]
                })
        
        # Extract MP4/M4A metadata
        elif isinstance(audio, MP4):
            if audio.tags:
                metadata.update({
                    'title': audio.tags.get('\xa9nam', [''])[0],
                    'artist': audio.tags.get('\xa9ART', [''])[0],
                    'album': audio.tags.get('\xa9alb', [''])[0],
                    'genre': audio.tags.get('\xa9gen', [''])[0],
                    'year': audio.tags.get('\xa9day', [''])[0],
                    'track_number': str(audio.tags.get('trkn', [(0, 0)])[0][0])
                })
        
        # Clean up metadata
        for key in metadata:
            if isinstance(metadata[key], str):
                metadata[key] = metadata[key].strip()
        
        return metadata
        
    except Exception as e:
        print(f"Error extracting metadata from {file_path}: {e}")
        return {'duration': 0}

def get_file_size(file_path):
    """Get file size in bytes"""
    try:
        return os.path.getsize(file_path)
    except:
        return 0

def get_file_extension(file_path):
    """Get file extension"""
    try:
        return os.path.splitext(file_path)[1].lower().replace('.', '')
    except:
        return ''