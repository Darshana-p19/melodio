"""
Audio streaming utilities for handling range requests and audio processing
"""

import os
import re
import mimetypes
from flask import Response, request
from werkzeug.datastructures import Range
from werkzeug.exceptions import RequestedRangeNotSatisfiable
import requests
from io import BytesIO

class AudioStreamer:
    """Handle audio streaming with range request support"""
    
    @staticmethod
    def create_stream_response(audio_source, duration=None, is_file=False):
        """
        Create streaming response for audio
        
        Args:
            audio_source: URL or file path
            duration: Audio duration in seconds (optional)
            is_file: True if source is a local file path
        """
        if is_file:
            return AudioStreamer._stream_from_file(audio_source, duration)
        else:
            return AudioStreamer._stream_from_url(audio_source, duration)
    
    @staticmethod
    def _stream_from_url(url, duration=None):
        """Stream audio from remote URL"""
        try:
            # Forward range headers if present
            headers = {}
            if request.headers.get('Range'):
                headers['Range'] = request.headers.get('Range')
            
            # Make request with streaming
            response = requests.get(url, headers=headers, stream=True, timeout=30)
            
            if response.status_code >= 400:
                return None
            
            # Determine content type
            content_type = response.headers.get('Content-Type', 'audio/mpeg')
            
            # Prepare response headers
            response_headers = {
                'Accept-Ranges': 'bytes',
                'Content-Type': content_type,
            }
            
            # Copy relevant headers from remote response
            for header in ['Content-Length', 'Content-Range', 'Content-Disposition']:
                if header in response.headers:
                    response_headers[header] = response.headers[header]
            
            # If we have duration but no content length, estimate it
            if duration and 'Content-Length' not in response_headers:
                # Rough estimate: 16kbps * duration
                estimated_size = duration * 2000  # Conservative estimate
                response_headers['Content-Length'] = str(estimated_size)
            
            # Create streaming response
            def generate():
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        yield chunk
            
            status_code = response.status_code
            
            return Response(
                generate(),
                status=status_code,
                headers=response_headers,
                direct_passthrough=True
            )
            
        except Exception as e:
            print(f"Error streaming from URL: {e}")
            return None
    
    @staticmethod
    def _stream_from_file(file_path, duration=None):
        """Stream audio from local file with range support"""
        try:
            if not os.path.exists(file_path):
                return None
            
            file_size = os.path.getsize(file_path)
            range_header = request.headers.get('Range')
            
            # Determine content type
            content_type, _ = mimetypes.guess_type(file_path)
            if not content_type:
                content_type = 'audio/mpeg'
            
            # Handle range request
            if range_header:
                try:
                    range_obj = Range.parse_range_header(range_header, file_size)
                    
                    if not range_obj or not range_obj.ranges:
                        raise RequestedRangeNotSatisfiable(file_size)
                    
                    # Handle single range (most common for audio)
                    if len(range_obj.ranges) == 1:
                        start, end = range_obj.ranges[0]
                        
                        # Handle open-ended ranges
                        if start is None:
                            start = file_size - end
                            end = file_size - 1
                        elif end is None:
                            end = file_size - 1
                        
                        # Validate range
                        if start >= file_size or end >= file_size or start > end:
                            raise RequestedRangeNotSatisfiable(file_size)
                        
                        length = end - start + 1
                        
                        # Stream the requested range
                        def generate():
                            with open(file_path, 'rb') as f:
                                f.seek(start)
                                remaining = length
                                while remaining > 0:
                                    chunk_size = min(8192, remaining)
                                    chunk = f.read(chunk_size)
                                    if not chunk:
                                        break
                                    remaining -= len(chunk)
                                    yield chunk
                        
                        return Response(
                            generate(),
                            status=206,
                            content_type=content_type,
                            headers={
                                'Content-Range': f'bytes {start}-{end}/{file_size}',
                                'Accept-Ranges': 'bytes',
                                'Content-Length': str(length),
                                'Content-Type': content_type
                            }
                        )
                
                except RequestedRangeNotSatisfiable:
                    # Fall back to full file
                    pass
            
            # Return full file (no range or invalid range)
            def generate_full():
                with open(file_path, 'rb') as f:
                    while True:
                        chunk = f.read(8192)
                        if not chunk:
                            break
                        yield chunk
            
            return Response(
                generate_full(),
                content_type=content_type,
                headers={
                    'Accept-Ranges': 'bytes',
                    'Content-Length': str(file_size),
                    'Content-Type': content_type
                }
            )
            
        except Exception as e:
            print(f"Error streaming from file: {e}")
            return None
    
    @staticmethod
    def get_audio_info(audio_source, is_file=False):
        """
        Get basic audio file information
        
        Returns: dict with duration, size, format, etc.
        """
        try:
            if is_file:
                if not os.path.exists(audio_source):
                    return None
                
                size = os.path.getsize(audio_source)
                content_type, _ = mimetypes.guess_type(audio_source)
                
                return {
                    'size': size,
                    'content_type': content_type or 'audio/mpeg',
                    'exists': True
                }
            else:
                # For URLs, do a HEAD request to get info
                response = requests.head(audio_source, timeout=5)
                
                if response.status_code == 200:
                    return {
                        'size': int(response.headers.get('Content-Length', 0)),
                        'content_type': response.headers.get('Content-Type', 'audio/mpeg'),
                        'accept_ranges': response.headers.get('Accept-Ranges', 'bytes'),
                        'exists': True
                    }
                else:
                    return None
                    
        except Exception as e:
            print(f"Error getting audio info: {e}")
            return None

class AudioConverter:
    """Handle audio format conversion if needed"""
    
    @staticmethod
    def get_supported_formats():
        """Get list of supported audio formats"""
        return {
            'mp3': 'audio/mpeg',
            'wav': 'audio/wav',
            'ogg': 'audio/ogg',
            'm4a': 'audio/mp4',
            'flac': 'audio/flac',
            'aac': 'audio/aac',
            'webm': 'audio/webm'
        }
    
    @staticmethod
    def is_format_supported(filename):
        """Check if audio format is supported"""
        _, ext = os.path.splitext(filename)
        ext = ext.lower().lstrip('.')
        return ext in AudioConverter.get_supported_formats()
    
    @staticmethod
    def get_content_type(filename):
        """Get content type for audio file"""
        _, ext = os.path.splitext(filename)
        ext = ext.lower().lstrip('.')
        return AudioConverter.get_supported_formats().get(ext, 'audio/mpeg')