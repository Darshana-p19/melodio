import os
from supabase import create_client, Client
from dotenv import load_dotenv
import logging
import warnings

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

class SupabaseClient:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SupabaseClient, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance
    
    def _initialize(self):
        """Initialize Supabase client"""
        self.url = os.getenv('SUPABASE_URL')
        self.service_key = os.getenv('SUPABASE_SERVICE_KEY')
        self.anon_key = os.getenv('SUPABASE_ANON_KEY') or os.getenv('SUPABASE_KEY')
        
        # Check if credentials are missing or dummy
        credentials_missing = not all([self.url, self.service_key, self.anon_key])
        credentials_dummy = any([
            'fake' in (self.url or '').lower(),
            'fake' in (self.service_key or '').lower(),
            'fake' in (self.anon_key or '').lower(),
            'dummy' in (self.url or '').lower()
        ])
        
        if credentials_missing or credentials_dummy:
            warnings.warn("⚠️ Supabase credentials are missing or using dummy values.")
            warnings.warn("   File uploads will be disabled. To enable file uploads:")
            warnings.warn("   1. Create a Supabase account at https://supabase.com")
            warnings.warn("   2. Get your credentials from the Supabase dashboard")
            warnings.warn("   3. Update the .env file with real credentials")
            
            self.client = None
            self.anon_client = None
            self.storage_enabled = False
            self.bucket_name = 'audio-files'
            logger.warning("Supabase client initialized in DISABLED mode")
            return
        
        try:
            # Initialize clients
            self.client = create_client(self.url, self.service_key)
            self.anon_client = create_client(self.url, self.anon_key)
            
            # Storage bucket name
            self.bucket_name = os.getenv('SUPABASE_STORAGE_BUCKET', 'audio-files')
            self.storage_enabled = True
            
            logger.info(f"Supabase client initialized successfully for project: {self.url}")
            
        except Exception as e:
            logger.error(f"Failed to initialize Supabase client: {e}")
            self.client = None
            self.anon_client = None
            self.storage_enabled = False
    
    def upload_file(self, file_data, file_name, content_type, folder="tracks"):
        """
        Upload file to Supabase Storage
        
        Args:
            file_data: Binary file data
            file_name: Name of the file
            content_type: MIME type of the file
            folder: Folder within bucket (tracks, podcasts, covers)
            
        Returns:
            dict: Upload result with URL and metadata
        """
        try:
            if not self.storage_enabled or not self.client:
                return {
                    "success": False,
                    "error": "File upload service not available",
                    "message": "Supabase credentials are missing or invalid. Please configure valid credentials in .env file"
                }
            
            # Generate unique filename
            import uuid
            from datetime import datetime
            
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            unique_id = str(uuid.uuid4())[:8]
            file_extension = file_name.split('.')[-1] if '.' in file_name else ''
            unique_filename = f"{folder}/{timestamp}_{unique_id}.{file_extension}"
            
            # Upload to Supabase Storage
            response = self.client.storage.from_(self.bucket_name).upload(
                path=unique_filename,
                file=file_data,
                file_options={"content-type": content_type}
            )
            
            # Get public URL
            public_url = self.client.storage.from_(self.bucket_name).get_public_url(unique_filename)
            
            return {
                "success": True,
                "filename": unique_filename,
                "original_name": file_name,
                "public_url": public_url,
                "content_type": content_type,
                "size_bytes": len(file_data)
            }
            
        except Exception as e:
            logger.error(f"Error uploading file to Supabase: {e}")
            return {
                "success": False,
                "error": str(e),
                "message": "Failed to upload file"
            }
    
    def delete_file(self, file_path):
        """Delete file from Supabase Storage"""
        try:
            if not self.storage_enabled or not self.client:
                return False
            
            self.client.storage.from_(self.bucket_name).remove([file_path])
            return True
        except Exception as e:
            logger.error(f"Error deleting file from Supabase: {e}")
            return False
    
    def list_files(self, folder="", limit=100):
        """List files in storage bucket"""
        try:
            if not self.storage_enabled or not self.client:
                return []
            
            files = self.client.storage.from_(self.bucket_name).list(folder)
            return files[:limit]
        except Exception as e:
            logger.error(f"Error listing files: {e}")
            return []
    
    def get_file_info(self, file_path):
        """Get file information"""
        try:
            if not self.storage_enabled or not self.client:
                return None
            
            # Get file metadata
            files = self.client.storage.from_(self.bucket_name).list(
                path=os.path.dirname(file_path)
            )
            
            for file_info in files:
                if file_info['name'] == os.path.basename(file_path):
                    # Get public URL
                    public_url = self.client.storage.from_(self.bucket_name).get_public_url(file_path)
                    file_info['public_url'] = public_url
                    return file_info
            
            return None
        except Exception as e:
            logger.error(f"Error getting file info: {e}")
            return None

# Global instance
supabase = SupabaseClient()