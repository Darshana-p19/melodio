"""supabase client for melodio music streaming app
handles database connection and storage operations"""

import os
from unittest import result
from supabase import create_client,Client
from config import Config

class SupabaseClient:
    _instance=None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SupabaseClient,cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance
    
    def _initialize(self):
        """initialize supabase client"""
        self.url=Config.SUPABASE_URL
        self.key=Config.SUPABASE_KEY
        self.storage_bucket=Config.SUPABASE_STORAGE_BUCKET
        
        if not self.url or not self.key:
            raise ValueError("supabase url and key must be set in environment variables")
        
        self.client:Client=create_client(self.url,self.key)
        print("supabase client initiaized successfully")
        
    def upload_audio_file(self,file_path,file_name,folder="tracks"):
        """upload audio file to supabase storage"""
        try:
            with open(file_path,'rb') as f:
                file_data=f.read()
                
            storage_path=f"{folder}/{file_name}"
            result=self.client.storage.from_(self.storage_bucket).upload(
                storage_path,
                file_data,
                file_options={"content-type":"audio/mpeg"}
            )
            
            #get public URL
            public_url=self.client.storage.from_(self.storage_bucket).get_public_url(storage_path)
            return{
                "success":True,
                "public_url":public_url,
                "storage_url":storage_path
            }
        
        except Exception as e:
            return{
                "success":False,
                "error":str(e)
            }
    
    def delete_audio_file(self,storage_path):
        """delete audio file from supabase storage"""
        try:
            result=self.client.storage.from_(self.storage_bucket).remove([storage_path])
            return {"success":True}
        
        except Exception as e:
            return {"success":False,"error":str(e)}
        
    def get_storage_url(self,storage_path):
        """get public url for a stored file"""
        try:
            return self.client.storage.from_(self.storage_bucket).get_public_url(storage_path)
    
        except Exception as e:
            return None
        
    def test_connection(self):
        """test supabase connection"""
        try:
            #try to fetch from a table that should exist
            resonse=self.client.table('users').select("*").limit(1).execute()
            return{
                "success":True,
                "message":"Supabase connection successful"
            }
        
        except Exception as e:
            return{
                "success":False,
                "error":str(e)
            }

#create supabase instance
supabase_client=SupabaseClient()