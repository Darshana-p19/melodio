import os
import magic
from werkzeug.utils import secure_filename
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class FileValidator:
    def __init__(self):
        # Allowed file extensions
        self.allowed_audio = {'mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'webm'}
        self.allowed_image = {'jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'}
        
        # Max file sizes in bytes (50MB for audio, 5MB for images)
        self.max_audio_size = 50 * 1024 * 1024  # 50MB
        self.max_image_size = 5 * 1024 * 1024   # 5MB
        
        # MIME type validation
        self.audio_mime_types = {
            'audio/mpeg': 'mp3',
            'audio/wav': 'wav',
            'audio/ogg': 'ogg',
            'audio/mp4': 'm4a',
            'audio/flac': 'flac',
            'audio/aac': 'aac',
            'audio/webm': 'webm'
        }
        
        self.image_mime_types = {
            'image/jpeg': 'jpg',
            'image/png': 'png',
            'image/gif': 'gif',
            'image/webp': 'webp',
            'image/bmp': 'bmp'
        }
    
    def validate_audio_file(self, file):
        """
        Validate audio file
        
        Args:
            file: FileStorage object from Flask
            
        Returns:
            tuple: (is_valid, error_message, file_info)
        """
        try:
            # Check if file exists
            if not file or file.filename == '':
                return False, "No file selected", None
            
            # Get secure filename
            original_filename = secure_filename(file.filename)
            file_extension = original_filename.rsplit('.', 1)[1].lower() if '.' in original_filename else ''
            
            # Check file size
            file.seek(0, 2)  # Seek to end
            file_size = file.tell()
            file.seek(0)  # Reset to beginning
            
            if file_size > self.max_audio_size:
                return False, f"File too large. Max size is {self.max_audio_size // (1024*1024)}MB", None
            
            # Check file extension
            if file_extension not in self.allowed_audio:
                return False, f"Invalid file extension. Allowed: {', '.join(self.allowed_audio)}", None
            
            # Check MIME type
            mime = magic.Magic(mime=True)
            mime_type = mime.from_buffer(file.read(2048))
            file.seek(0)  # Reset to beginning
            
            if mime_type not in self.audio_mime_types:
                return False, f"Invalid file type. Detected: {mime_type}", None
            
            # Verify extension matches MIME type
            expected_extension = self.audio_mime_types.get(mime_type)
            if file_extension != expected_extension:
                # Rename file to correct extension
                new_filename = original_filename.rsplit('.', 1)[0] + '.' + expected_extension
                logger.warning(f"File extension mismatch. Renaming {original_filename} to {new_filename}")
                original_filename = new_filename
            
            # Get file duration (optional)
            duration = self._get_audio_duration(file)
            file.seek(0)  # Reset to beginning
            
            file_info = {
                'original_name': original_filename,
                'size_bytes': file_size,
                'mime_type': mime_type,
                'extension': file_extension,
                'duration_seconds': duration
            }
            
            return True, "File is valid", file_info
            
        except Exception as e:
            logger.error(f"Error validating audio file: {e}")
            return False, f"Validation error: {str(e)}", None
    
    def validate_image_file(self, file):
        """
        Validate image file
        
        Args:
            file: FileStorage object from Flask
            
        Returns:
            tuple: (is_valid, error_message, file_info)
        """
        try:
            # Check if file exists
            if not file or file.filename == '':
                return False, "No file selected", None
            
            # Get secure filename
            original_filename = secure_filename(file.filename)
            file_extension = original_filename.rsplit('.', 1)[1].lower() if '.' in original_filename else ''
            
            # Check file size
            file.seek(0, 2)
            file_size = file.tell()
            file.seek(0)
            
            if file_size > self.max_image_size:
                return False, f"Image too large. Max size is {self.max_image_size // (1024*1024)}MB", None
            
            # Check file extension
            if file_extension not in self.allowed_image:
                return False, f"Invalid image extension. Allowed: {', '.join(self.allowed_image)}", None
            
            # Check MIME type
            mime = magic.Magic(mime=True)
            mime_type = mime.from_buffer(file.read(2048))
            file.seek(0)
            
            if mime_type not in self.image_mime_types:
                return False, f"Invalid image type. Detected: {mime_type}", None
            
            # Get image dimensions (optional)
            from PIL import Image
            try:
                img = Image.open(file)
                width, height = img.size
                file.seek(0)
            except:
                width, height = None, None
            
            file_info = {
                'original_name': original_filename,
                'size_bytes': file_size,
                'mime_type': mime_type,
                'extension': file_extension,
                'dimensions': {'width': width, 'height': height}
            }
            
            return True, "Image is valid", file_info
            
        except Exception as e:
            logger.error(f"Error validating image file: {e}")
            return False, f"Validation error: {str(e)}", None
    
    def _get_audio_duration(self, file):
        """Get audio file duration using mutagen"""
        try:
            from mutagen import File
            
            # Save temporary file
            import tempfile
            with tempfile.NamedTemporaryFile(delete=False, suffix='.tmp') as tmp:
                tmp.write(file.read())
                tmp_path = tmp.name
            
            # Get duration
            audio = File(tmp_path)
            duration = audio.info.length if audio else None
            
            # Clean up
            import os
            os.unlink(tmp_path)
            
            return duration
            
        except Exception as e:
            logger.warning(f"Could not get audio duration: {e}")
            return None

# Global instance
file_validator = FileValidator()
