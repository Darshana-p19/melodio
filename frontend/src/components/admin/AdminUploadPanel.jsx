// import React, { useState } from 'react';
// import { Upload, Music, X, Trash2, Eye, EyeOff } from 'lucide-react';

// const AdminUploadPanel = () => {
//   const [file, setFile] = useState(null);
//   const [uploading, setUploading] = useState(false);
//   const [uploadProgress, setUploadProgress] = useState(0);
//   const [uploadedFiles, setUploadedFiles] = useState([]);
//   const [showList, setShowList] = useState(false);
//   const [formData, setFormData] = useState({
//     title: '',
//     artist: '',
//     genre: '',
//     album: '',
//     year: ''
//   });
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');

//   // Get auth token from localStorage (adjust based on your auth system)
//   const getAuthToken = () => {
//     return localStorage.getItem('supabaseToken');
//   };

//   const handleFileChange = (e) => {
//     const selectedFile = e.target.files[0];
//     if (selectedFile) {
//       const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/flac', 'audio/aac'];
//       const maxSize = 50 * 1024 * 1024; // 50MB
      
//       if (!validTypes.includes(selectedFile.type)) {
//         setError('Please select a valid audio file (MP3, WAV, M4A, OGG, FLAC, AAC)');
//         return;
//       }
      
//       if (selectedFile.size > maxSize) {
//         setError('File size must be less than 50MB');
//         return;
//       }
      
//       setFile(selectedFile);
//       setError('');
      
//       // Auto-fill title from filename
//       if (!formData.title) {
//         const fileName = selectedFile.name.replace(/\.[^/.]+$/, "");
//         setFormData(prev => ({ ...prev, title: fileName }));
//       }
//     }
//   };

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   const handleUpload = async (e) => {
//     e.preventDefault();
    
//     if (!file) {
//       setError('Please select an audio file');
//       return;
//     }
    
//     if (!formData.title.trim()) {
//       setError('Title is required');
//       return;
//     }
    
//     setUploading(true);
//     setError('');
//     setSuccess('');
    
//     const data = new FormData();
//     data.append('audio_file', file);
//     data.append('title', formData.title);
//     data.append('artist', formData.artist);
//     data.append('genre', formData.genre);
//     data.append('album', formData.album);
//     data.append('year', formData.year);
    
//     try {
//       const response = await fetch('http://localhost:5000/api/admin/upload', {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${getAuthToken()}`
//         },
//         body: data
//       });
      
//       const result = await response.json();
      
//       if (response.ok) {
//         setSuccess('Audio uploaded successfully!');
//         setFile(null);
//         setFormData({
//           title: '',
//           artist: '',
//           genre: '',
//           album: '',
//           year: ''
//         });
//         document.getElementById('fileInput').value = '';
        
//         // Refresh the list
//         fetchUploadedFiles();
//       } else {
//         setError(result.error || 'Upload failed');
//       }
//     } catch (err) {
//       setError('Network error. Please try again.');
//     } finally {
//       setUploading(false);
//       setUploadProgress(0);
//     }
//   };

//   const fetchUploadedFiles = async () => {
//     try {
//       const response = await fetch('http://localhost:5000/api/admin/audio', {
//         headers: {
//           'Authorization': `Bearer ${getAuthToken()}`
//         }
//       });
      
//       if (response.ok) {
//         const result = await response.json();
//         setUploadedFiles(result.data || []);
//       }
//     } catch (err) {
//       console.error('Error fetching files:', err);
//     }
//   };

//   const handleDelete = async (id) => {
//     if (!window.confirm('Are you sure you want to delete this audio file?')) {
//       return;
//     }
    
//     try {
//       const response = await fetch(`http://localhost:5000/api/admin/audio/${id}`, {
//         method: 'DELETE',
//         headers: {
//           'Authorization': `Bearer ${getAuthToken()}`
//         }
//       });
      
//       if (response.ok) {
//         setSuccess('Audio deleted successfully!');
//         fetchUploadedFiles();
//       } else {
//         const result = await response.json();
//         setError(result.error || 'Delete failed');
//       }
//     } catch (err) {
//       setError('Network error. Please try again.');
//     }
//   };

//   const formatFileSize = (bytes) => {
//     if (bytes === 0) return '0 Bytes';
//     const k = 1024;
//     const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//     const i = Math.floor(Math.log(bytes) / Math.log(k));
//     return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-4 md:p-8">
//       <div className="max-w-6xl mx-auto">
//         <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
//           {/* Header */}
//           <div className="flex items-center justify-between mb-8">
//             <div className="flex items-center space-x-3">
//               <div className="p-3 bg-blue-100 rounded-xl">
//                 <Music className="w-8 h-8 text-blue-600" />
//               </div>
//               <div>
//                 <h1 className="text-3xl font-bold text-gray-900">Audio Upload Panel</h1>
//                 <p className="text-gray-600">Admin-only audio management system</p>
//               </div>
//             </div>
            
//             <button
//               onClick={() => {
//                 setShowList(!showList);
//                 if (!showList) fetchUploadedFiles();
//               }}
//               className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
//             >
//               {showList ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
//               <span>{showList ? 'Hide List' : 'Show Uploaded'}</span>
//             </button>
//           </div>

//           {/* Messages */}
//           {error && (
//             <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
//               <p className="text-red-700">{error}</p>
//             </div>
//           )}
          
//           {success && (
//             <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
//               <p className="text-green-700">{success}</p>
//             </div>
//           )}

//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//             {/* Upload Form */}
//             <div className="lg:col-span-2">
//               <form onSubmit={handleUpload} className="space-y-6">
//                 {/* File Upload Area */}
//                 <div className="border-3 border-dashed border-gray-300 rounded-2xl p-8 text-center transition hover:border-blue-400">
//                   <input
//                     id="fileInput"
//                     type="file"
//                     accept="audio/*"
//                     onChange={handleFileChange}
//                     className="hidden"
//                   />
                  
//                   {!file ? (
//                     <label htmlFor="fileInput" className="cursor-pointer block">
//                       <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//                       <div className="space-y-2">
//                         <p className="text-lg font-medium text-gray-700">
//                           Click to upload audio file
//                         </p>
//                         <p className="text-sm text-gray-500">
//                           MP3, WAV, M4A, OGG, FLAC, AAC (Max 50MB)
//                         </p>
//                       </div>
//                     </label>
//                   ) : (
//                     <div className="space-y-4">
//                       <Music className="w-16 h-16 text-blue-500 mx-auto" />
//                       <div>
//                         <p className="font-medium text-gray-900">{file.name}</p>
//                         <p className="text-sm text-gray-500">
//                           {formatFileSize(file.size)}
//                         </p>
//                       </div>
//                       <button
//                         type="button"
//                         onClick={() => {
//                           setFile(null);
//                           document.getElementById('fileInput').value = '';
//                         }}
//                         className="inline-flex items-center text-red-600 hover:text-red-700"
//                       >
//                         <X className="w-4 h-4 mr-1" />
//                         Remove file
//                       </button>
//                     </div>
//                   )}
//                 </div>

//                 {/* Metadata Form */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Title *
//                     </label>
//                     <input
//                       type="text"
//                       name="title"
//                       value={formData.title}
//                       onChange={handleInputChange}
//                       required
//                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
//                       placeholder="Enter track title"
//                     />
//                   </div>
                  
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Artist
//                     </label>
//                     <input
//                       type="text"
//                       name="artist"
//                       value={formData.artist}
//                       onChange={handleInputChange}
//                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
//                       placeholder="Enter artist name"
//                     />
//                   </div>
                  
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Genre
//                     </label>
//                     <input
//                       type="text"
//                       name="genre"
//                       value={formData.genre}
//                       onChange={handleInputChange}
//                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
//                       placeholder="e.g., Pop, Rock, Jazz"
//                     />
//                   </div>
                  
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Album
//                     </label>
//                     <input
//                       type="text"
//                       name="album"
//                       value={formData.album}
//                       onChange={handleInputChange}
//                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
//                       placeholder="Enter album name"
//                     />
//                   </div>
                  
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Year
//                     </label>
//                     <input
//                       type="number"
//                       name="year"
//                       value={formData.year}
//                       onChange={handleInputChange}
//                       min="1900"
//                       max={new Date().getFullYear()}
//                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
//                       placeholder="2024"
//                     />
//                   </div>
//                 </div>

//                 {/* Upload Button */}
//                 <button
//                   type="submit"
//                   disabled={uploading || !file}
//                   className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition flex items-center justify-center space-x-3"
//                 >
//                   {uploading ? (
//                     <>
//                       <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                       <span>Uploading... {uploadProgress}%</span>
//                     </>
//                   ) : (
//                     <>
//                       <Upload className="w-5 h-5" />
//                       <span>Upload Audio</span>
//                     </>
//                   )}
//                 </button>
//               </form>
//             </div>

//             {/* Uploaded Files List */}
//             {showList && (
//               <div className="lg:col-span-1">
//                 <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
//                   <h2 className="text-xl font-bold text-gray-900 mb-4">Uploaded Files</h2>
                  
//                   {uploadedFiles.length === 0 ? (
//                     <p className="text-gray-500 text-center py-8">No files uploaded yet</p>
//                   ) : (
//                     <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
//                       {uploadedFiles.map((audio) => (
//                         <div key={audio.id} className="bg-white p-4 rounded-lg border border-gray-200">
//                           <div className="flex items-start justify-between">
//                             <div className="flex-1 min-w-0">
//                               <p className="font-medium text-gray-900 truncate">{audio.title}</p>
//                               <div className="flex items-center space-x-3 mt-2 text-sm text-gray-600">
//                                 <span>{audio.artist || 'Unknown Artist'}</span>
//                                 {audio.genre && (
//                                   <>
//                                     <span>•</span>
//                                     <span className="px-2 py-1 bg-gray-100 rounded">
//                                       {audio.genre}
//                                     </span>
//                                   </>
//                                 )}
//                               </div>
//                               <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
//                                 <span>{formatFileSize(audio.file_size)}</span>
//                                 <span>{new Date(audio.uploaded_at).toLocaleDateString()}</span>
//                               </div>
//                             </div>
                            
//                             <button
//                               onClick={() => handleDelete(audio.id)}
//                               className="ml-3 p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
//                               title="Delete"
//                             >
//                               <Trash2 className="w-4 h-4" />
//                             </button>
//                           </div>
                          
//                           <audio
//                             controls
//                             className="w-full mt-3"
//                             src={audio.audio_url}
//                           >
//                             Your browser does not support the audio element.
//                           </audio>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminUploadPanel;

import React, { useState } from 'react';
import { Upload, Music, X, Trash2, Eye, EyeOff, BarChart, Folder } from 'lucide-react';

const AdminUploadPanel = () => {
  const [file, setFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [showList, setShowList] = useState(false);
  const [activeTab, setActiveTab] = useState('track'); // 'track' or 'podcast'
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    description: '',
    category: '',
    author: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [stats, setStats] = useState(null);

  // Get auth token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('access_token');
  };

  const handleFileChange = (e, type = 'audio') => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (type === 'audio') {
        const validTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/flac', 'audio/aac'];
        const maxSize = 50 * 1024 * 1024; // 50MB
        
        if (!validTypes.includes(selectedFile.type)) {
          setError('Please select a valid audio file (MP3, WAV, M4A, OGG, FLAC, AAC)');
          return;
        }
        
        if (selectedFile.size > maxSize) {
          setError('File size must be less than 50MB');
          return;
        }
        
        setFile(selectedFile);
        
        // Auto-fill title from filename
        if (!formData.title) {
          const fileName = selectedFile.name.replace(/\.[^/.]+$/, "");
          setFormData(prev => ({ ...prev, title: fileName }));
        }
      } else {
        // Cover image
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        const maxSize = 5 * 1024 * 1024; // 5MB
        
        if (!validTypes.includes(selectedFile.type)) {
          setError('Please select a valid image file (JPEG, PNG, GIF, WebP)');
          return;
        }
        
        if (selectedFile.size > maxSize) {
          setError('Cover image must be less than 5MB');
          return;
        }
        
        setCoverFile(selectedFile);
      }
      setError('');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // old
  // const handleUpload = async (e) => {
  //   e.preventDefault();
    
  //   if (activeTab === 'track' && !file) {
  //     setError('Please select an audio file');
  //     return;
  //   }
    
  //   if (!formData.title.trim()) {
  //     setError('Title is required');
  //     return;
  //   }
    
  //   if (activeTab === 'track' && !formData.artist.trim()) {
  //     setError('Artist is required for tracks');
  //     return;
  //   }
    
  //   if (activeTab === 'podcast' && !formData.author.trim()) {
  //     setError('Author is required for podcasts');
  //     return;
  //   }
    
  //   setUploading(true);
  //   setError('');
  //   setSuccess('');
    
  //   const data = new FormData();
    
  //   if (activeTab === 'track') {
  //     data.append('audio_file', file);
  //     data.append('title', formData.title);
  //     data.append('artist', formData.artist);
  //     data.append('album', formData.album || '');
  //     data.append('genre', formData.genre || '');
  //     data.append('description', formData.description || '');
  //     if (coverFile) {
  //       data.append('cover_file', coverFile);
  //     }
      
  //     try {
  //       const response = await fetch('http://localhost:5000/api/admin/upload/track', {
  //         method: 'POST',
  //         headers: {
  //           'Authorization': `Bearer ${getAuthToken()}`
  //         },
  //         body: data
  //       });
        
  //       const result = await response.json();
        
  //       if (response.ok && result.success) {
  //         setSuccess('Track uploaded successfully!');
  //         resetForm();
  //         fetchStats();
  //         if (showList) fetchUploadedFiles();
  //       } else {
  //         setError(result.error || 'Upload failed');
  //       }
  //     } catch (err) {
  //       setError('Network error. Please try again.');
  //     }
  //   } else if (activeTab === 'podcast') {
  //     data.append('title', formData.title);
  //     data.append('author', formData.author);
  //     data.append('description', formData.description || '');
  //     data.append('category', formData.category || '');
  //     if (coverFile) {
  //       data.append('cover_file', coverFile);
  //     }
      
  //     try {
  //       const response = await fetch('http://localhost:5000/api/admin/upload/podcast', {
  //         method: 'POST',
  //         headers: {
  //           'Authorization': `Bearer ${getAuthToken()}`
  //         },
  //         body: data
  //       });
        
  //       const result = await response.json();
        
  //       if (response.ok && result.success) {
  //         setSuccess('Podcast created successfully!');
  //         resetForm();
  //         fetchStats();
  //       } else {
  //         setError(result.error || 'Upload failed');
  //       }
  //     } catch (err) {
  //       setError('Network error. Please try again.');
  //     }
  //   }
    
  //   setUploading(false);
  // };

//   const handleUpload = async (e) => {
//     e.preventDefault();
    
//     if (activeTab === 'track' && !file) {
//         setError('Please select an audio file');
//         return;
//     }
    
//     if (!formData.title.trim()) {
//         setError('Title is required');
//         return;
//     }
    
//     if (activeTab === 'track' && !formData.artist.trim()) {
//         setError('Artist is required for tracks');
//         return;
//     }
    
//     if (activeTab === 'podcast' && !formData.author.trim()) {
//         setError('Author is required for podcasts');
//         return;
//     }
    
//     setUploading(true);
//     setError('');
//     setSuccess('');
    
//     const data = new FormData();
    
//     if (activeTab === 'track') {
//         data.append('audio_file', file);
//         data.append('title', formData.title);
//         data.append('artist', formData.artist);
//         data.append('album', formData.album || '');
//         data.append('genre', formData.genre || '');
//         data.append('description', formData.description || '');
//         if (coverFile) {
//             data.append('cover_file', coverFile);
//         }
        
//         try {
//             console.log('Uploading track...', {
//                 title: formData.title,
//                 artist: formData.artist,
//                 file: file.name
//             });
            
//             const response = await fetch('http://localhost:5000/api/admin/upload/track', {
//                 method: 'POST',
//                 headers: {
//                     'Authorization': `Bearer ${getAuthToken()}`
//                 },
//                 body: data
//             });
            
//             console.log('Response status:', response.status);
            
//             // Try to parse response
//             let result;
//             try {
//                 result = await response.json();
//                 console.log('Response data:', result);
//             } catch (parseError) {
//                 console.error('Failed to parse JSON:', parseError);
//                 const text = await response.text();
//                 console.log('Raw response:', text);
//                 throw new Error(`Server returned invalid JSON: ${text}`);
//             }
            
//             if (response.ok && result.success) {
//                 setSuccess('Track uploaded successfully!');
//                 resetForm();
//                 fetchStats();
//                 if (showList) fetchUploadedFiles();
//             } else {
//                 setError(result.error || `Upload failed with status ${response.status}`);
//             }
//         } catch (err) {
//             console.error('Upload error:', err);
//             setError(`Network error: ${err.message}. Please check if the server is running.`);
//         }
//     }
    
//     // ... rest of your code for podcast upload
    
//     setUploading(false);
// };

// it will 200 code
// const handleUpload = async (e) => {
//   e.preventDefault();
  
//   if (activeTab === 'track' && !file) {
//     setError('Please select an audio file');
//     return;
//   }
  
//   setUploading(true);
//   setError('');
//   setSuccess('');
  
//   const data = new FormData();
  
//   if (activeTab === 'track') {
//     data.append('audio_file', file);
//     data.append('title', formData.title);
//     data.append('artist', formData.artist);
//     data.append('album', formData.album || '');
//     data.append('genre', formData.genre || '');
//     data.append('description', formData.description || '');
//     if (coverFile) {
//       data.append('cover_file', coverFile);
//     }
    
//     try {
//       console.log('Uploading track...', {
//         title: formData.title,
//         artist: formData.artist,
//         file: file.name
//       });
      
//       const token = getAuthToken();
//       console.log('Using token:', token ? 'Yes' : 'No');
      
//       const headers = {};
//       if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//       }
      
//       // Don't set Content-Type header for FormData - browser sets it automatically
      
//       const response = await fetch('http://localhost:5000/api/admin/upload/track', {
//         method: 'POST',
//         headers: headers,
//         body: data,
//         credentials: 'include'  // Important for CORS with credentials
//       });
      
//       console.log('Response status:', response.status);
//       console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
//       let result;
//       try {
//         result = await response.json();
//         console.log('Response data:', result);
//       } catch (parseError) {
//         console.error('Failed to parse JSON:', parseError);
//         const text = await response.text();
//         console.log('Raw response:', text);
//         throw new Error(`Server error: ${text}`);
//       }
      
//       if (response.ok && result.success) {
//         setSuccess('Track uploaded successfully!');
//         resetForm();
//       } else {
//         setError(result.error || `Upload failed with status ${response.status}`);
//       }
//     } catch (err) {
//       console.error('Upload error:', err);
//       setError(`Upload failed: ${err.message}. Make sure the server is running.`);
//     }
//   }
  
//   setUploading(false);
// };

// it will give message /data in console good
// const handleUpload = async (e) => {
//   e.preventDefault();
  
//   if (activeTab === 'track' && !file) {
//     setError('Please select an audio file');
//     return;
//   }
  
//   setUploading(true);
//   setError('');
//   setSuccess('');
  
//   const data = new FormData();
  
//   if (activeTab === 'track') {
//     data.append('audio_file', file);
//     data.append('title', formData.title);
//     data.append('artist', formData.artist);
//     data.append('album', formData.album || '');
//     data.append('genre', formData.genre || '');
//     data.append('description', formData.description || '');
//     if (coverFile) {
//       data.append('cover_file', coverFile);
//     }
    
//     try {
//       console.log('🎵 Uploading track...', {
//         title: formData.title,
//         artist: formData.artist,
//         file: file.name
//       });
      
//       const token = getAuthToken();
//       console.log('🔑 Token found:', token ? 'YES' : 'NO');
//       console.log('🔑 Token preview:', token ? `${token.substring(0, 20)}...` : 'No token');
      
//       // Debug: Check what's in localStorage
//       console.log('🔍 localStorage contents:');
//       for (let i = 0; i < localStorage.length; i++) {
//         const key = localStorage.key(i);
//         console.log(`  ${key}: ${localStorage.getItem(key)?.substring(0, 50)}...`);
//       }
      
//       const headers = {};
//       if (token) {
//         headers['Authorization'] = `Bearer ${token}`;
//       }
      
//       console.log('📤 Request headers:', headers);
      
//       const response = await fetch('http://localhost:5000/api/admin/upload/track', {
//         method: 'POST',
//         headers: headers,
//         body: data,
//         credentials: 'include'
//       });
      
//       console.log('📥 Response status:', response.status);
//       console.log('📥 Response ok?', response.ok);
      
//       let result;
//       try {
//         const text = await response.text();
//         console.log('📥 Raw response text:', text);
//         result = text ? JSON.parse(text) : {};
//       } catch (parseError) {
//         console.error('❌ Parse error:', parseError);
//         throw new Error('Invalid server response');
//       }
      
//       if (response.ok) {
//         if (result.success) {
//           setSuccess('✅ Track uploaded successfully!');
//           resetForm();
//         } else {
//           setError(`❌ Server error: ${result.error || 'Unknown error'}`);
//         }
//       } else {
//         setError(`❌ HTTP ${response.status}: ${result.error || 'Request failed'}`);
//       }
//     } catch (err) {
//       console.error('❌ Upload error:', err);
//       setError(`❌ Upload failed: ${err.message}`);
//     }
//   }
  
//   setUploading(false);
// };

// Add this function to refresh the token
const refreshAuthToken = async () => {
  try {
    // Check if there's a refresh token
    const refreshToken = localStorage.getItem('refresh_token');
    
    if (!refreshToken) {
      console.log('❌ No refresh token found');
      return null;
    }
    
    console.log('🔄 Attempting to refresh token...');
    
    const response = await fetch('http://localhost:5000/api/auth/refresh', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Token refreshed successfully');
      
      // Save new token
      if (result.access_token) {
        localStorage.setItem('access_token', result.access_token);
        return result.access_token;
      }
    }
    
    console.log('❌ Failed to refresh token');
    return null;
  } catch (err) {
    console.error('❌ Token refresh error:', err);
    return null;
  }
};

// Update your handleUpload function to include token refresh
const handleUpload = async (e) => {
  e.preventDefault();
  
  if (activeTab === 'track' && !file) {
    setError('Please select an audio file');
    return;
  }
  
  setUploading(true);
  setError('');
  setSuccess('');
  
  const data = new FormData();
  
  if (activeTab === 'track') {
    data.append('audio_file', file);
    data.append('title', formData.title);
    data.append('artist', formData.artist);
    data.append('album', formData.album || '');
    data.append('genre', formData.genre || '');
    data.append('description', formData.description || '');
    if (coverFile) {
      data.append('cover_file', coverFile);
    }
    
    try {
      console.log('🎵 Uploading track...');
      
      // Get token
      let token = getAuthToken();
      
      // Try the upload
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      console.log('📤 Attempting upload with token...');
      
      let response = await fetch('http://localhost:5000/api/admin/upload/track', {
        method: 'POST',
        headers: headers,
        body: data,
        credentials: 'include'
      });
      
      // If token expired, try to refresh and retry
      if (response.status === 401) {
        console.log('🔑 Token expired, attempting refresh...');
        
        const refreshedToken = await refreshAuthToken();
        if (refreshedToken) {
          // Update headers with new token
          headers['Authorization'] = `Bearer ${refreshedToken}`;
          
          console.log('🔄 Retrying upload with refreshed token...');
          response = await fetch('http://localhost:5000/api/admin/upload/track', {
            method: 'POST',
            headers: headers,
            body: data,
            credentials: 'include'
          });
        }
      }
      
      console.log('📥 Response status:', response.status);
      
      let result;
      try {
        const text = await response.text();
        console.log('📥 Raw response text:', text);
        result = text ? JSON.parse(text) : {};
      } catch (parseError) {
        console.error('❌ Parse error:', parseError);
        throw new Error('Invalid server response');
      }
      
      if (response.ok) {
        if (result.success) {
          setSuccess('✅ Track uploaded successfully!');
          resetForm();
        } else {
          setError(`❌ Server error: ${result.error || 'Unknown error'}`);
        }
      } else {
        setError(`❌ HTTP ${response.status}: ${result.error || 'Request failed'}`);
      }
    } catch (err) {
      console.error('❌ Upload error:', err);
      setError(`❌ Upload failed: ${err.message}`);
    }
  }
  
  setUploading(false);
};

  const fetchUploadedFiles = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/storage/files', {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setUploadedFiles(result.files || []);
        }
      }
    } catch (err) {
      console.error('Error fetching files:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          setStats(result.stats);
        }
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleDeleteFile = async (filePath) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/admin/storage/cleanup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          delete: true,
          file_path: filePath
        })
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        setSuccess('File deleted successfully!');
        fetchUploadedFiles();
        fetchStats();
      } else {
        setError(result.error || 'Delete failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  };

  const resetForm = () => {
    setFile(null);
    setCoverFile(null);
    setFormData({
      title: '',
      artist: '',
      album: '',
      genre: '',
      description: '',
      category: '',
      author: ''
    });
    document.getElementById('audioInput').value = '';
    document.getElementById('coverInput').value = '';
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown';
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  // return (
  //   <div className="min-h-screen bg-gray-50 p-4 md:p-8">
  //   //   <div className="max-w-7xl mx-auto">
  //   //     <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
  //   //       {/* Header */}
  //   //       <div className="flex items-center justify-between mb-8">
  //   //         <div className="flex items-center space-x-3">
  //   //           <div className="p-3 bg-blue-100 rounded-xl">
  //   //             <Music className="w-8 h-8 text-blue-600" />
  //   //           </div>
  //   //           <div>
  //   //             <h1 className="text-3xl font-bold text-gray-900">Admin Upload Panel</h1>
  //   //             <p className="text-gray-600">Manage audio content and storage</p>
  //   //           </div>
  //   //         </div>
            
  //   //         <div className="flex items-center space-x-4">
  //   //           <button
  //   //             onClick={() => {
  //   //               setShowList(!showList);
  //   //               if (!showList) {
  //   //                 fetchUploadedFiles();
  //   //                 fetchStats();
  //   //               }
  //   //             }}
  //   //             className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
  //   //           >
  //   //             {showList ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
  //   //             <span>{showList ? 'Hide Storage' : 'View Storage'}</span>
  //   //           </button>
              
  //   //           <button
  //   //             onClick={fetchStats}
  //   //             className="flex items-center space-x-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded-lg transition"
  //   //           >
  //   //             <BarChart className="w-5 h-5" />
  //   //             <span>Refresh Stats</span>
  //   //           </button>
  //   //         </div>
  //   //       </div>

  //   //       {/* Stats Banner */}
  //   //       {stats && (
  //   //         <div className="mb-6 p-4 bg-blue-50 rounded-xl">
  //   //           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
  //   //             <div className="text-center">
  //   //               <p className="text-sm text-blue-600">Total Tracks</p>
  //   //               <p className="text-2xl font-bold">{stats.counts?.tracks || 0}</p>
  //   //             </div>
  //   //             <div className="text-center">
  //   //               <p className="text-sm text-green-600">Total Podcasts</p>
  //   //               <p className="text-2xl font-bold">{stats.counts?.podcasts || 0}</p>
  //   //             </div>
  //   //             <div className="text-center">
  //   //               <p className="text-sm text-purple-600">Storage Used</p>
  //   //               <p className="text-2xl font-bold">{stats.storage?.total_size_mb || 0} MB</p>
  //   //             </div>
  //   //             <div className="text-center">
  //   //               <p className="text-sm text-orange-600">Total Files</p>
  //   //               <p className="text-2xl font-bold">{stats.storage?.total_files || 0}</p>
  //   //             </div>
  //   //           </div>
  //   //         </div>
  //   //       )}

  //   //       {/* Messages */}
  //   //       {error && (
  //   //         <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
  //   //           <p className="text-red-700">{error}</p>
  //   //         </div>
  //   //       )}
          
  //   //       {success && (
  //   //         <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
  //   //           <p className="text-green-700">{success}</p>
  //   //         </div>
  //   //       )}

  //   //       {/* Tabs */}
  //   //       <div className="mb-6 border-b border-gray-200">
  //   //         <nav className="flex space-x-4">
  //   //           <button
  //   //             onClick={() => setActiveTab('track')}
  //   //             className={`py-2 px-4 font-medium ${activeTab === 'track' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
  //   //           >
  //   //             Upload Track
  //   //           </button>
  //   //           <button
  //   //             onClick={() => setActiveTab('podcast')}
  //   //             className={`py-2 px-4 font-medium ${activeTab === 'podcast' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
  //   //           >
  //   //             Upload Podcast
  //   //           </button>
  //   //         </nav>
  //   //       </div>

  //   //       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
  //   //         {/* Upload Form */}
  //   //         <div className="lg:col-span-2">
  //   //           <form onSubmit={handleUpload} className="space-y-6">
  //   //             {activeTab === 'track' ? (
  //   //               <>
  //   //                 {/* Audio File Upload */}
  //   //                 <div className="border-3 border-dashed border-gray-300 rounded-2xl p-8 text-center transition hover:border-blue-400">
  //   //                   <input
  //   //                     id="audioInput"
  //   //                     type="file"
  //   //                     accept="audio/*"
  //   //                     onChange={(e) => handleFileChange(e, 'audio')}
  //   //                     className="hidden"
  //   //                   />
                      
  //   //                   {!file ? (
  //   //                     <label htmlFor="audioInput" className="cursor-pointer block">
  //   //                       <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
  //   //                       <div className="space-y-2">
  //   //                         <p className="text-lg font-medium text-gray-700">
  //   //                           Click to upload audio file
  //   //                         </p>
  //   //                         <p className="text-sm text-gray-500">
  //   //                           MP3, WAV, M4A, OGG, FLAC, AAC (Max 50MB)
  //   //                         </p>
  //   //                       </div>
  //   //                     </label>
  //   //                   ) : (
  //   //                     <div className="space-y-4">
  //   //                       <Music className="w-16 h-16 text-blue-500 mx-auto" />
  //   //                       <div>
  //   //                         <p className="font-medium text-gray-900">{file.name}</p>
  //   //                         <p className="text-sm text-gray-500">
  //   //                           {formatFileSize(file.size)}
  //   //                         </p>
  //   //                       </div>
  //   //                       <button
  //   //                         type="button"
  //   //                         onClick={() => {
  //   //                           setFile(null);
  //   //                           document.getElementById('audioInput').value = '';
  //   //                         }}
  //   //                         className="inline-flex items-center text-red-600 hover:text-red-700"
  //   //                       >
  //   //                         <X className="w-4 h-4 mr-1" />
  //   //                         Remove file
  //   //                       </button>
  //   //                     </div>
  //   //                   )}
  //   //                 </div>

  //   //                 {/* Cover Image Upload (Optional) */}
  //   //                 <div>
  //   //                   <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                     Cover Image (Optional)
  //   //                   </label>
  //   //                   <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
  //   //                     <input
  //   //                       id="coverInput"
  //   //                       type="file"
  //   //                       accept="image/*"
  //   //                       onChange={(e) => handleFileChange(e, 'image')}
  //   //                       className="hidden"
  //   //                     />
                        
  //   //                     {!coverFile ? (
  //   //                       <label htmlFor="coverInput" className="cursor-pointer block text-center">
  //   //                         <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
  //   //                         <p className="text-sm text-gray-600">Upload cover image</p>
  //   //                       </label>
  //   //                     ) : (
  //   //                       <div className="flex items-center justify-between">
  //   //                         <div>
  //   //                           <p className="font-medium">{coverFile.name}</p>
  //   //                           <p className="text-sm text-gray-500">
  //   //                             {formatFileSize(coverFile.size)}
  //   //                           </p>
  //   //                         </div>
  //   //                         <button
  //   //                           type="button"
  //   //                           onClick={() => {
  //   //                             setCoverFile(null);
  //   //                             document.getElementById('coverInput').value = '';
  //   //                           }}
  //   //                           className="text-red-600 hover:text-red-700"
  //   //                         >
  //   //                           <X className="w-4 h-4" />
  //   //                         </button>
  //   //                       </div>
  //   //                     )}
  //   //                   </div>
  //   //                 </div>

  //   //                 {/* Track Metadata Form */}
  //   //                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Title *
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="title"
  //   //                       value={formData.title}
  //   //                       onChange={handleInputChange}
  //   //                       required
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="Enter track title"
  //   //                     />
  //   //                   </div>
                      
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Artist *
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="artist"
  //   //                       value={formData.artist}
  //   //                       onChange={handleInputChange}
  //   //                       required
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="Enter artist name"
  //   //                     />
  //   //                   </div>
                      
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Album
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="album"
  //   //                       value={formData.album}
  //   //                       onChange={handleInputChange}
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="Enter album name"
  //   //                     />
  //   //                   </div>
                      
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Genre
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="genre"
  //   //                       value={formData.genre}
  //   //                       onChange={handleInputChange}
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="e.g., Pop, Rock, Jazz"
  //   //                     />
  //   //                   </div>
  //   //                 </div>

  //   //                 <div>
  //   //                   <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                     Description (Optional)
  //   //                   </label>
  //   //                   <textarea
  //   //                     name="description"
  //   //                     value={formData.description}
  //   //                     onChange={handleInputChange}
  //   //                     rows="3"
  //   //                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                     placeholder="Track description..."
  //   //                   />
  //   //                 </div>
  //   //               </>
  //   //             ) : (
  //   //               <>
  //   //                 {/* Podcast Form */}
  //   //                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Podcast Title *
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="title"
  //   //                       value={formData.title}
  //   //                       onChange={handleInputChange}
  //   //                       required
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="Enter podcast title"
  //   //                     />
  //   //                   </div>
                      
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Author *
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="author"
  //   //                       value={formData.author}
  //   //                       onChange={handleInputChange}
  //   //                       required
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="Enter author name"
  //   //                     />
  //   //                   </div>
                      
  //   //                   <div>
  //   //                     <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                       Category
  //   //                     </label>
  //   //                     <input
  //   //                       type="text"
  //   //                       name="category"
  //   //                       value={formData.category}
  //   //                       onChange={handleInputChange}
  //   //                       className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                       placeholder="e.g., Technology, Business, Health"
  //   //                     />
  //   //                   </div>
  //   //                 </div>

  //   //                 <div>
  //   //                   <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                     Description
  //   //                   </label>
  //   //                   <textarea
  //   //                     name="description"
  //   //                     value={formData.description}
  //   //                     onChange={handleInputChange}
  //   //                     rows="4"
  //   //                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
  //   //                     placeholder="Podcast description..."
  //   //                   />
  //   //                 </div>

  //   //                 {/* Cover Image Upload for Podcast */}
  //   //                 <div>
  //   //                   <label className="block text-sm font-medium text-gray-700 mb-2">
  //   //                     Cover Image *
  //   //                   </label>
  //   //                   <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
  //   //                     <input
  //   //                       id="coverInput"
  //   //                       type="file"
  //   //                       accept="image/*"
  //   //                       onChange={(e) => handleFileChange(e, 'image')}
  //   //                       className="hidden"
  //   //                     />
                        
  //   //                     {!coverFile ? (
  //   //                       <label htmlFor="coverInput" className="cursor-pointer block text-center">
  //   //                         <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
  //   //                         <p className="text-sm text-gray-600">Upload podcast cover image</p>
  //   //                       </label>
  //   //                     ) : (
  //   //                       <div className="flex items-center justify-between">
  //   //                         <div>
  //   //                           <p className="font-medium">{coverFile.name}</p>
  //   //                           <p className="text-sm text-gray-500">
  //   //                             {formatFileSize(coverFile.size)}
  //   //                           </p>
  //   //                         </div>
  //   //                         <button
  //   //                           type="button"
  //   //                           onClick={() => {
  //   //                             setCoverFile(null);
  //   //                             document.getElementById('coverInput').value = '';
  //   //                           }}
  //   //                           className="text-red-600 hover:text-red-700"
  //   //                         >
  //   //                           <X className="w-4 h-4" />
  //   //                         </button>
  //   //                       </div>
  //   //                     )}
  //   //                   </div>
  //   //                 </div>
  //   //               </>
  //   //             )}

  //   //             {/* Upload Button */}
  //   //             <button
  //   //               type="submit"
  //   //               disabled={uploading}
  //   //               className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition flex items-center justify-center space-x-3"
  //   //             >
  //   //               {uploading ? (
  //   //                 <>
  //   //                   <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
  //   //                   <span>Uploading...</span>
  //   //                 </>
  //   //               ) : (
  //   //                 <>
  //   //                   <Upload className="w-5 h-5" />
  //   //                   <span>{activeTab === 'track' ? 'Upload Track' : 'Create Podcast'}</span>
  //   //                 </>
  //   //               )}
  //   //             </button>
  //   //           </form>
  //   //         </div>

  //   //         {/* Storage Files List */}
  //   //         {showList && (
  //   //           <div className="lg:col-span-1">
  //   //             <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
  //   //               <div className="flex items-center justify-between mb-4">
  //   //                 <h2 className="text-xl font-bold text-gray-900">Storage Files</h2>
  //   //                 <button
  //   //                   onClick={fetchUploadedFiles}
  //   //                   className="p-2 text-gray-600 hover:text-gray-800"
  //   //                   title="Refresh"
  //   //                 >
  //   //                   <Folder className="w-5 h-5" />
  //   //                 </button>
  //   //               </div>
                  
  //   //               {uploadedFiles.length === 0 ? (
  //   //                 <p className="text-gray-500 text-center py-8">No files in storage</p>
  //   //               ) : (
  //   //                 <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
  //   //                   {uploadedFiles.map((file, index) => (
  //   //                     <div key={index} className="bg-white p-3 rounded-lg border border-gray-200">
  //   //                       <div className="flex items-start justify-between">
  //   //                         <div className="flex-1 min-w-0">
  //   //                           <p className="font-medium text-gray-900 text-sm truncate">
  //   //                             {file.name}
  //   //                           </p>
  //   //                           <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
  //   //                             <span>{file.metadata?.mimetype || 'Unknown type'}</span>
  //   //                             <span>•</span>
  //   //                             <span>{formatFileSize(file.metadata?.size)}</span>
  //   //                           </div>
  //   //                         </div>
                            
  //   //                         <button
  //   //                           onClick={() => handleDeleteFile(file.name)}
  //   //                           className="ml-2 p-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
  //   //                           title="Delete"
  //   //                         >
  //   //                           <Trash2 className="w-4 h-4" />
  //   //                         </button>
  //   //                       </div>
  //   //                     </div>
  //   //                   ))}
  //   //                 </div>
  //   //               )}
  //   //             </div>
  //   //           </div>
  //   //         )}
  //   //       </div>
  //   //     </div>
  //   //   </div>
  //    </div>
  // );
return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Music className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Upload Panel</h1>
                <p className="text-gray-600">Manage audio content and storage</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  setShowList(!showList);
                  if (!showList) {
                    fetchUploadedFiles();
                    fetchStats();
                  }
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
              >
                {showList ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                <span>{showList ? 'Hide Storage' : 'View Storage'}</span>
              </button>
              
              <button
                onClick={fetchStats}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded-lg transition"
              >
                <BarChart className="w-5 h-5" />
                <span>Refresh Stats</span>
              </button>
            </div>
          </div>

          {/* Stats Banner */}
          {stats && (
            <div className="mb-6 p-4 bg-blue-50 rounded-xl">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-sm text-blue-600">Total Tracks</p>
                  <p className="text-2xl font-bold">{stats.counts?.tracks || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-green-600">Total Podcasts</p>
                  <p className="text-2xl font-bold">{stats.counts?.podcasts || 0}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-purple-600">Storage Used</p>
                  <p className="text-2xl font-bold">{stats.storage?.total_size_mb || 0} MB</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-orange-600">Total Files</p>
                  <p className="text-2xl font-bold">{stats.storage?.total_files || 0}</p>
                </div>
              </div>
            </div>
          )}

          {/* Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-700">{error}</p>
            </div>
          )}
          
          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-green-700">{success}</p>
            </div>
          )}

          {/* Tabs */}
          <div className="mb-6 border-b border-gray-200">
            <nav className="flex space-x-4">
              <button
                onClick={() => setActiveTab('track')}
                className={`py-2 px-4 font-medium ${activeTab === 'track' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Upload Track
              </button>
              <button
                onClick={() => setActiveTab('podcast')}
                className={`py-2 px-4 font-medium ${activeTab === 'podcast' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Upload Podcast
              </button>
            </nav>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Upload Form */}
            <div className="lg:col-span-2">
              <form onSubmit={handleUpload} className="space-y-6">
                {activeTab === 'track' ? (
                  <>
                    {/* Audio File Upload */}
                    <div className="border-3 border-dashed border-gray-300 rounded-2xl p-8 text-center transition hover:border-blue-400">
                      <input
                        id="audioInput"
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleFileChange(e, 'audio')}
                        className="hidden"
                      />
                      
                      {!file ? (
                        <label htmlFor="audioInput" className="cursor-pointer block">
                          <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                          <div className="space-y-2">
                            <p className="text-lg font-medium text-gray-700">
                              Click to upload audio file
                            </p>
                            <p className="text-sm text-gray-500">
                              MP3, WAV, M4A, OGG, FLAC, AAC (Max 50MB)
                            </p>
                          </div>
                        </label>
                      ) : (
                        <div className="space-y-4">
                          <Music className="w-16 h-16 text-blue-500 mx-auto" />
                          <div>
                            <p className="font-medium text-gray-900">{file.name}</p>
                            <p className="text-sm text-gray-500">
                              {formatFileSize(file.size)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setFile(null);
                              document.getElementById('audioInput').value = '';
                            }}
                            className="inline-flex items-center text-red-600 hover:text-red-700"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Remove file
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Cover Image Upload (Optional) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cover Image (Optional)
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
                        <input
                          id="coverInput"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'image')}
                          className="hidden"
                        />
                        
                        {!coverFile ? (
                          <label htmlFor="coverInput" className="cursor-pointer block text-center">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Upload cover image</p>
                          </label>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{coverFile.name}</p>
                              <p className="text-sm text-gray-500">
                                {formatFileSize(coverFile.size)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCoverFile(null);
                                document.getElementById('coverInput').value = '';
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Track Metadata Form */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Title *
                        </label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="Enter track title"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Artist *
                        </label>
                        <input
                          type="text"
                          name="artist"
                          value={formData.artist}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="Enter artist name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Album
                        </label>
                        <input
                          type="text"
                          name="album"
                          value={formData.album}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="Enter album name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Genre
                        </label>
                        <input
                          type="text"
                          name="genre"
                          value={formData.genre}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="e.g., Pop, Rock, Jazz"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description (Optional)
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                        placeholder="Track description..."
                      />
                    </div>
                  </>
                ) : (
                  <>
                    {/* Podcast Form */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Podcast Title *
                        </label>
                        <input
                          type="text"
                          name="title"
                          value={formData.title}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="Enter podcast title"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Author *
                        </label>
                        <input
                          type="text"
                          name="author"
                          value={formData.author}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="Enter author name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category
                        </label>
                        <input
                          type="text"
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                          placeholder="e.g., Technology, Business, Health"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 placeholder:text-gray-500"
                        placeholder="Podcast description..."
                      />
                    </div>

                    {/* Cover Image Upload for Podcast */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cover Image *
                      </label>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-4">
                        <input
                          id="coverInput"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'image')}
                          className="hidden"
                        />
                        
                        {!coverFile ? (
                          <label htmlFor="coverInput" className="cursor-pointer block text-center">
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Upload podcast cover image</p>
                          </label>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{coverFile.name}</p>
                              <p className="text-sm text-gray-500">
                                {formatFileSize(coverFile.size)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCoverFile(null);
                                document.getElementById('coverInput').value = '';
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {/* Upload Button */}
                <button
                  type="submit"
                  disabled={uploading}
                  className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition flex items-center justify-center space-x-3"
                >
                  {uploading ? (
                    <>
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      <span>{activeTab === 'track' ? 'Upload Track' : 'Create Podcast'}</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Storage Files List */}
            {showList && (
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900">Storage Files</h2>
                    <button
                      onClick={fetchUploadedFiles}
                      className="p-2 text-gray-600 hover:text-gray-800"
                      title="Refresh"
                    >
                      <Folder className="w-5 h-5" />
                    </button>
                  </div>
                  
                  {uploadedFiles.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No files in storage</p>
                  ) : (
                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="bg-white p-3 rounded-lg border border-gray-200">
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 text-sm truncate">
                                {file.name}
                              </p>
                              <div className="flex items-center space-x-3 mt-1 text-xs text-gray-500">
                                <span>{file.metadata?.mimetype || 'Unknown type'}</span>
                                <span>•</span>
                                <span>{formatFileSize(file.metadata?.size)}</span>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => handleDeleteFile(file.name)}
                              className="ml-2 p-1 text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

};

export default AdminUploadPanel;