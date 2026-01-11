// import React, { useState, useEffect } from 'react'
// import { Plus, Search, Filter, Grid, List } from 'lucide-react'
// import PlaylistCard from '../components/PlaylistCard'
// import PlaylistForm from '../components/PlaylistForm'
// import PlaylistMenu from '../components/PlaylistMenu'
// import LoadingSpinner from '../components/LoadingSpinner'
// import ErrorMessage from '../components/ErrorMessage'
// import { usePlayer } from '../context/PlayerContext'

// const Playlists = () => {
//   const [playlists, setPlaylists] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState(null)
//   const [showCreateForm, setShowCreateForm] = useState(false)
//   const [editingPlaylist, setEditingPlaylist] = useState(null)
//   const [searchQuery, setSearchQuery] = useState('')
//   const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
//   const [filter, setFilter] = useState('all') // 'all', 'public', 'private'

//   const { addToQueue } = usePlayer()

//   const API_BASE = 'http://localhost:5000/api/playlist'

//   // Fetch playlists old 
//   // const fetchPlaylists = async () => {
//   //   try {
//   //     setLoading(true)
//   //     setError(null)
      
//   //     const token = localStorage.getItem('token')
//   //     const response = await fetch(`${API_BASE}/playlists`, {
//   //       headers: {
//   //         'Authorization': `Bearer ${token}`,
//   //         'Content-Type': 'application/json'
//   //       }
//   //     })
      
//   //     if (!response.ok) throw new Error('Failed to fetch playlists')
      
//   //     const data = await response.json()
//   //     setPlaylists(data.playlists || [])
      
//   //   } catch (err) {
//   //     console.error('Error fetching playlists:', err)
//   //     setError('Failed to load playlists')
//   //     // Fallback to mock data
//   //     setPlaylists(generateMockPlaylists())
//   //   } finally {
//   //     setLoading(false)
//   //   }
//   // }

//   // only id error
// // const fetchPlaylists = async () => {
// //   try {
// //     setLoading(true)
// //     setError(null)
    
// //     const token = localStorage.getItem('token')
// //     console.log('Fetching playlist with ID:', id) // Debug log
// //     console.log('Using token:', token ? 'Present' : 'Missing') // Debug log
    
// //     const response = await fetch(`${API_BASE}/playlists/${id}`, {
// //       headers: {
// //         'Authorization': `Bearer ${token}`,
// //         'Content-Type': 'application/json'
// //       },
// //       credentials: 'include' // Add this if using cookies/sessions
// //     })
    
// //     console.log('Response status:', response.status) // Debug log
    
// //     if (!response.ok) {
// //       // Try to get error details from response
// //       const errorData = await response.json().catch(() => ({}))
// //       console.error('Error response:', errorData)
      
// //       throw new Error(
// //         errorData.message || 
// //         `Failed to fetch playlist: ${response.status} ${response.statusText}`
// //       )
// //     }
    
// //     const data = await response.json()
// //     console.log('Playlist data:', data) // Debug log
// //     setPlaylist(data.playlist || data) // Try both patterns
    
// //   } catch (err) {
// //     console.error('Error fetching playlist:', err)
// //     setError(err.message || 'Failed to load playlist')
// //     // Fallback to mock data
// //     setPlaylist(generateMockPlaylist(id))
// //   } finally {
// //     setLoading(false)
// //   }
// // }

// // REPLACE your current fetchPlaylists function with this:

// // only error
// // const fetchPlaylists = async () => {
// //   try {
// //     setLoading(true);
// //     setError(null);
    
// //     const token = localStorage.getItem('token');
// //     console.log('Fetching all playlists...'); // Debug log
    
// //     const response = await fetch(`${API_BASE}/playlists`, {
// //       headers: {
// //         'Authorization': `Bearer ${token}`,
// //         'Content-Type': 'application/json'
// //       }
// //     });
    
// //     console.log('Playlists response status:', response.status);
    
// //     if (!response.ok) {
// //       // Fallback to mock data
// //       console.log('API error, using mock playlists');
// //       setPlaylists(generateMockPlaylists());
// //       setLoading(false);
// //       return;
// //     }
    
// //     const data = await response.json();
// //     console.log('Playlists data:', data);
    
// //     if (data.success && data.playlists) {
// //       setPlaylists(data.playlists);
// //     } else if (data.playlists) {
// //       // Some APIs return playlists directly
// //       setPlaylists(data.playlists);
// //     } else {
// //       setPlaylists(generateMockPlaylists());
// //     }
    
// //   } catch (err) {
// //     console.error('Error fetching playlists:', err);
// //     setError(err.message || 'Failed to load playlists');
// //     // Fallback to mock data
// //     setPlaylists(generateMockPlaylists());
// //   } finally {
// //     setLoading(false);
// //   }
// // };

// const fetchPlaylists = async () => {
//   try {
//     setLoading(true);
//     setError(null);
    
//     const token = localStorage.getItem('token');
//     console.log('Fetching all playlists...'); // Debug log
    
//     const response = await fetch(`${API_BASE}/playlists`, {
//       headers: {
//         'Authorization': `Bearer ${token}`,
//         'Content-Type': 'application/json'
//       }
//     });
    
//     console.log('Playlists response status:', response.status);
    
//     if (!response.ok) {
//       // Fallback to mock data
//       console.log('API error, using mock playlists');
//       setPlaylists(generateMockPlaylists());
//       setLoading(false);
//       return;
//     }
    
//     const data = await response.json();
//     console.log('Playlists data:', data);
    
//     if (data.success && data.playlists) {
//       setPlaylists(data.playlists);
//     } else if (data.playlists) {
//       // Some APIs return playlists directly
//       setPlaylists(data.playlists);
//     } else {
//       setPlaylists(generateMockPlaylists());
//     }
    
//   } catch (err) {
//     console.error('Error fetching playlists:', err);
//     setError(err.message || 'Failed to load playlists');
//     // Fallback to mock data
//     setPlaylists(generateMockPlaylists());
//   } finally {
//     setLoading(false);
//   }
// };

//   // Generate mock playlists for fallback
//   const generateMockPlaylists = () => {
//     return Array.from({ length: 6 }, (_, i) => ({
//       id: i + 1,
//       name: `My Playlist ${i + 1}`,
//       description: `A collection of my favorite tracks. Created for special moments.`,
//       is_public: i % 2 === 0,
//       cover_image: `https://picsum.photos/300/300?playlist=${i}`,
//       track_count: 12 + i * 3,
//       owner_name: 'You',
//       created_at: new Date(Date.now() - i * 86400000).toISOString(),
//       updated_at: new Date(Date.now() - i * 43200000).toISOString(),
//       tracks: []
//     }))
//   }

//   // Create playlist
//   const handleCreatePlaylist = async (formData) => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await fetch(`${API_BASE}/playlists`, {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(formData)
//       })
      
//       if (!response.ok) throw new Error('Failed to create playlist')
      
//       const data = await response.json()
//       setPlaylists(prev => [data.playlist, ...prev])
//       setShowCreateForm(false)
      
//     } catch (err) {
//       console.error('Error creating playlist:', err)
//       alert('Failed to create playlist. Please try again.')
//     }
//   }

//   // Update playlist
//   const handleUpdatePlaylist = async (playlistId, formData) => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await fetch(`${API_BASE}/playlists/${playlistId}`, {
//         method: 'PUT',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify(formData)
//       })
      
//       if (!response.ok) throw new Error('Failed to update playlist')
      
//       const data = await response.json()
//       setPlaylists(prev => prev.map(p => 
//         p.id === playlistId ? data.playlist : p
//       ))
//       setEditingPlaylist(null)
      
//     } catch (err) {
//       console.error('Error updating playlist:', err)
//       alert('Failed to update playlist. Please try again.')
//     }
//   }

//   // Delete playlist
//   const handleDeletePlaylist = async (playlistId) => {
//     try {
//       const token = localStorage.getItem('token')
//       const response = await fetch(`${API_BASE}/playlists/${playlistId}`, {
//         method: 'DELETE',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         }
//       })
      
//       if (!response.ok) throw new Error('Failed to delete playlist')
      
//       setPlaylists(prev => prev.filter(p => p.id !== playlistId))
      
//     } catch (err) {
//       console.error('Error deleting playlist:', err)
//       alert('Failed to delete playlist. Please try again.')
//     }
//   }

//   // Filter playlists
//   const filteredPlaylists = playlists.filter(playlist => {
//     // Search filter
//     const matchesSearch = playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//                          playlist.description?.toLowerCase().includes(searchQuery.toLowerCase())
    
//     // Privacy filter
//     const matchesFilter = filter === 'all' || 
//                          (filter === 'public' && playlist.is_public) ||
//                          (filter === 'private' && !playlist.is_public)
    
//     return matchesSearch && matchesFilter
//   })

//   useEffect(() => {
//     fetchPlaylists()
//   }, [])

//   if (loading && playlists.length === 0) {
//     return (
//       <div className="min-h-screen bg-dark pt-20 px-6">
//         <LoadingSpinner text="Loading your playlists..." />
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-dark pt-20 px-4 md:px-6">
//       {/* Header */}
//       <div className="mb-8">
//         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
//           <div>
//             <h1 className="text-3xl font-bold text-white mb-2">Your Playlists</h1>
//             <p className="text-gray-400">
//               Create and manage your music collections
//             </p>
//           </div>
          
//           <button
//             onClick={() => setShowCreateForm(true)}
//             className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 rounded-full text-white transition"
//           >
//             <Plus className="w-5 h-5" />
//             <span>New Playlist</span>
//           </button>
//         </div>

//         {/* Search and Filters */}
//         <div className="space-y-4">
//           {/* Search Bar */}
//           <div className="relative">
//             <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
//             <input
//               type="text"
//               placeholder="Search playlists..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
//             />
//           </div>

//           {/* Filters */}
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-4">
//               <div className="flex items-center gap-2">
//                 <Filter className="w-5 h-5 text-gray-400" />
//                 <div className="flex bg-gray-900 rounded-lg p-1">
//                   {['all', 'public', 'private'].map((filterType) => (
//                     <button
//                       key={filterType}
//                       onClick={() => setFilter(filterType)}
//                       className={`px-4 py-2 rounded capitalize text-sm ${
//                         filter === filterType
//                           ? 'bg-gray-800 text-white'
//                           : 'text-gray-400 hover:text-white'
//                       }`}
//                     >
//                       {filterType}
//                     </button>
//                   ))}
//                 </div>
//               </div>
              
//               <span className="text-sm text-gray-400">
//                 {filteredPlaylists.length} of {playlists.length} playlists
//               </span>
//             </div>

//             {/* View Mode */}
//             <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-1">
//               <button
//                 onClick={() => setViewMode('grid')}
//                 className={`p-2 rounded ${viewMode === 'grid' ? 'bg-gray-800 text-white' : 'text-gray-400'}`}
//               >
//                 <Grid className="w-5 h-5" />
//               </button>
//               <button
//                 onClick={() => setViewMode('list')}
//                 className={`p-2 rounded ${viewMode === 'list' ? 'bg-gray-800 text-white' : 'text-gray-400'}`}
//               >
//                 <List className="w-5 h-5" />
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Error Display */}
//       {error && (
//         <div className="mb-6">
//           <ErrorMessage 
//             message={error}
//             onRetry={fetchPlaylists}
//           />
//         </div>
//       )}

//       {/* Playlists Grid */}
//       {filteredPlaylists.length === 0 ? (
//         <div className="text-center py-12">
//           <div className="w-24 h-24 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
//             <Plus className="w-12 h-12 text-gray-400" />
//           </div>
//           <h3 className="text-xl font-semibold text-white mb-2">No playlists found</h3>
//           <p className="text-gray-400 mb-6">
//             {searchQuery ? 'Try a different search term' : 'Create your first playlist to get started'}
//           </p>
//           <button
//             onClick={() => setShowCreateForm(true)}
//             className="px-6 py-3 bg-primary hover:bg-primary/80 rounded-full text-white transition"
//           >
//             Create Playlist
//           </button>
//         </div>
//       ) : (
//         <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-4'} gap-4 md:gap-6`}>
//           {filteredPlaylists.map((playlist) => (
//             viewMode === 'grid' ? (
//               <div key={playlist.id} className="relative">
//                 <PlaylistCard
//                   playlist={playlist}
//                   onMenuClick={(pl, e) => {
//                     e.preventDefault()
//                     setEditingPlaylist(pl)
//                   }}
//                 />
//                 <div className="absolute top-4 right-4 z-10">
//                   <PlaylistMenu
//                     playlist={playlist}
//                     onEdit={setEditingPlaylist}
//                     onDelete={handleDeletePlaylist}
//                   />
//                 </div>
//               </div>
//             ) : (
//               // List View
//               <div
//                 key={playlist.id}
//                 className="flex items-center gap-4 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-800/70 transition"
//               >
//                 {/* Cover */}
//                 <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
//                   {playlist.cover_image ? (
//                     <img
//                       src={playlist.cover_image}
//                       alt={playlist.name}
//                       className="w-full h-full rounded-lg object-cover"
//                     />
//                   ) : (
//                     <span className="text-2xl">🎵</span>
//                   )}
//                 </div>

//                 {/* Info */}
//                 <div className="flex-1 min-w-0">
//                   <h3 className="font-semibold text-white truncate">{playlist.name}</h3>
//                   <p className="text-gray-400 text-sm truncate">
//                     {playlist.description || 'No description'}
//                   </p>
//                   <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
//                     <span>{playlist.track_count} tracks</span>
//                     <span>•</span>
//                     <span>{playlist.is_public ? 'Public' : 'Private'}</span>
//                     <span>•</span>
//                     <span>Updated {new Date(playlist.updated_at).toLocaleDateString()}</span>
//                   </div>
//                 </div>

//                 {/* Actions */}
//                 <div className="flex items-center gap-2">
//                   <PlaylistMenu
//                     playlist={playlist}
//                     onEdit={setEditingPlaylist}
//                     onDelete={handleDeletePlaylist}
//                   />
//                 </div>
//               </div>
//             )
//           ))}
//         </div>
//       )}

//       {/* Create/Edit Form */}
//       {showCreateForm && (
//         <PlaylistForm
//           onSubmit={handleCreatePlaylist}
//           onCancel={() => setShowCreateForm(false)}
//         />
//       )}

//       {editingPlaylist && (
//         <PlaylistForm
//           initialData={editingPlaylist}
//           onSubmit={(formData) => handleUpdatePlaylist(editingPlaylist.id, formData)}
//           onCancel={() => setEditingPlaylist(null)}
//         />
//       )}
//     </div>
//   )
// }

// export default Playlists

import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Grid, List } from 'lucide-react';
import PlaylistCard from '../components/PlaylistCard';
import PlaylistForm from '../components/PlaylistForm';
import PlaylistMenu from '../components/PlaylistMenu';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { usePlayer } from '../context/PlayerContext';

const Playlists = () => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [filter, setFilter] = useState('all'); // 'all', 'public', 'private'

  const { addToQueue } = usePlayer();

  const API_BASE = 'http://localhost:5000/api';

  // CORRECTED: Fetch ALL playlists
  // const fetchPlaylists = async () => {
  //   try {
  //     setLoading(true);
  //     setError(null);
      
  //     const token = localStorage.getItem('token');
  //     console.log('Fetching all playlists...');
      
  //     const response = await fetch(`${API_BASE}/playlists`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`,
  //         'Content-Type': 'application/json'
  //       }
  //     });
      
  //     console.log('Playlists response status:', response.status);
      
  //     if (!response.ok) {
  //       // Fallback to mock data
  //       console.log('API error, using mock playlists');
  //       setPlaylists(generateMockPlaylists());
  //       setLoading(false);
  //       return;
  //     }
      
  //     const data = await response.json();
  //     console.log('Playlists data:', data);
      
  //     if (data.success && data.playlists) {
  //       setPlaylists(data.playlists);
  //     } else if (data.playlists) {
  //       setPlaylists(data.playlists);
  //     } else {
  //       setPlaylists(generateMockPlaylists());
  //     }
      
  //   } catch (err) {
  //     console.error('Error fetching playlists:', err);
  //     setError(err.message || 'Failed to load playlists');
  //     setPlaylists(generateMockPlaylists());
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // error of api fetching
//   const fetchPlaylists = async () => {
//   try {
//     setLoading(true);
//     setError(null);
    
//     const token = localStorage.getItem('token');
//     console.log('Fetching all playlists...');
    
//     // Try multiple endpoints
//     const endpoints = [
//       `${API_BASE}/playlists`,
//       'http://localhost:5000/api/playlists', // Try without /playlist in path
//       'http://localhost:5000/api/music/playlists' // Try music endpoint
//     ];
    
//     let response = null;
//     let data = null;
    
//     for (const endpoint of endpoints) {
//       try {
//         console.log(`Trying endpoint: ${endpoint}`);
//         response = await fetch(endpoint, {
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json'
//           }
//         });
        
//         if (response.ok) {
//           data = await response.json();
//           console.log(`Success with endpoint: ${endpoint}`);
//           break;
//         }
//       } catch (err) {
//         console.log(`Failed with endpoint: ${endpoint}`, err.message);
//         continue;
//       }
//     }
    
//     if (!response || !response.ok) {
//       console.log('All endpoints failed, using mock playlists');
//       setPlaylists(generateMockPlaylists());
//       setLoading(false);
//       return;
//     }
    
//     console.log('Playlists data:', data);
    
//     if (data.success && data.playlists) {
//       setPlaylists(data.playlists);
//     } else if (data.playlists) {
//       setPlaylists(data.playlists);
//     } else if (data.tracks) {
//       // If we got tracks instead, create playlists from them
//       const playlistsFromTracks = createPlaylistsFromTracks(data.tracks);
//       setPlaylists(playlistsFromTracks);
//     } else {
//       setPlaylists(generateMockPlaylists());
//     }
    
//   } catch (err) {
//     console.error('Error fetching playlists:', err);
//     setError(err.message || 'Failed to load playlists');
//     setPlaylists(generateMockPlaylists());
//   } finally {
//     setLoading(false);
//   }
// };

const fetchPlaylists = async () => {
  try {
    setLoading(true);
    
    // Try the direct endpoint we know works
    const response = await fetch(`${API_BASE}/playlists`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('Success! Got playlists:', data);
      setPlaylists(data.playlists || []);
    } else {
      // Fallback to mock
      console.log('Using mock playlists');
      setPlaylists(generateMockPlaylists());
    }
    
  } catch (error) {
    console.error('Error:', error);
    setPlaylists(generateMockPlaylists());
  } finally {
    setLoading(false);
  }
};

const createPlaylistsFromTracks = (tracks) => {
  if (!tracks || !Array.isArray(tracks)) return generateMockPlaylists();
  
  // Group tracks by genre to create playlists
  const playlistsByGenre = {};
  
  tracks.forEach((track, index) => {
    const genre = track.genre || 'Unknown';
    if (!playlistsByGenre[genre]) {
      playlistsByGenre[genre] = {
        id: index + 1,
        name: `${genre} Mix`,
        description: `Best ${genre} tracks`,
        is_public: true,
        cover_image: track.cover_image || `https://picsum.photos/300/300?genre=${genre}`,
        track_count: 0,
        owner_name: 'You',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        tracks: []
      };
    }
    playlistsByGenre[genre].track_count++;
  });
  
  return Object.values(playlistsByGenre);
};

// Helper function to create playlists from tracks
// const createPlaylistsFromTracks = (tracks) => {
//   if (!tracks || !Array.isArray(tracks)) return generateMockPlaylists();
  
//   // Group tracks by genre to create playlists
//   const playlistsByGenre = {};
  
//   tracks.forEach((track, index) => {
//     const genre = track.genre || 'Unknown';
//     if (!playlistsByGenre[genre]) {
//       playlistsByGenre[genre] = {
//         id: index + 1,
//         name: `${genre} Mix`,
//         description: `Best ${genre} tracks`,
//         is_public: true,
//         cover_image: track.cover_image || `https://picsum.photos/300/300?genre=${genre}`,
//         track_count: 0,
//         owner_name: 'You',
//         created_at: new Date().toISOString(),
//         updated_at: new Date().toISOString(),
//         tracks: []
//       };
//     }
//     playlistsByGenre[genre].track_count++;
//   });
  
//   return Object.values(playlistsByGenre);
// };



  // Generate mock playlists for fallback
  const generateMockPlaylists = () => {
    return Array.from({ length: 6 }, (_, i) => ({
      id: i + 1,
      name: `My Playlist ${i + 1}`,
      description: `A collection of my favorite tracks. Created for special moments.`,
      is_public: i % 2 === 0,
      cover_image: `https://picsum.photos/300/300?playlist=${i}`,
      track_count: 12 + i * 3,
      owner_name: 'You',
      created_at: new Date(Date.now() - i * 86400000).toISOString(),
      updated_at: new Date(Date.now() - i * 43200000).toISOString(),
      tracks: []
    }));
  };

  // Create playlist
  const handleCreatePlaylist = async (formData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/playlists`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Failed to create playlist');
      
      const data = await response.json();
      setPlaylists(prev => [data.playlist, ...prev]);
      setShowCreateForm(false);
      
    } catch (err) {
      console.error('Error creating playlist:', err);
      alert('Failed to create playlist. Please try again.');
    }
  };

  // Update playlist
  const handleUpdatePlaylist = async (playlistId, formData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/playlists/${playlistId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('Failed to update playlist');
      
      const data = await response.json();
      setPlaylists(prev => prev.map(p => 
        p.id === playlistId ? data.playlist : p
      ));
      setEditingPlaylist(null);
      
    } catch (err) {
      console.error('Error updating playlist:', err);
      alert('Failed to update playlist. Please try again.');
    }
  };

  // Delete playlist
  const handleDeletePlaylist = async (playlistId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/playlists/${playlistId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('Failed to delete playlist');
      
      setPlaylists(prev => prev.filter(p => p.id !== playlistId));
      
    } catch (err) {
      console.error('Error deleting playlist:', err);
      alert('Failed to delete playlist. Please try again.');
    }
  };

  // Filter playlists
  const filteredPlaylists = playlists.filter(playlist => {
    // Search filter
    const matchesSearch = playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         playlist.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Privacy filter
    const matchesFilter = filter === 'all' || 
                         (filter === 'public' && playlist.is_public) ||
                         (filter === 'private' && !playlist.is_public);
    
    return matchesSearch && matchesFilter;
  });

  useEffect(() => {
    fetchPlaylists();
  }, []);

  if (loading && playlists.length === 0) {
    return (
      <div className="min-h-screen bg-dark pt-20 px-6">
        <LoadingSpinner text="Loading your playlists..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pt-20 px-4 md:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Your Playlists</h1>
            <p className="text-gray-400">
              Create and manage your music collections
            </p>
          </div>
          
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 rounded-full text-white transition"
          >
            <Plus className="w-5 h-5" />
            <span>New Playlist</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search playlists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <div className="flex bg-gray-900 rounded-lg p-1">
                  {['all', 'public', 'private'].map((filterType) => (
                    <button
                      key={filterType}
                      onClick={() => setFilter(filterType)}
                      className={`px-4 py-2 rounded capitalize text-sm ${
                        filter === filterType
                          ? 'bg-gray-800 text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {filterType}
                    </button>
                  ))}
                </div>
              </div>
              
              <span className="text-sm text-gray-400">
                {filteredPlaylists.length} of {playlists.length} playlists
              </span>
            </div>

            {/* View Mode */}
            <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-gray-800 text-white' : 'text-gray-400'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-gray-800 text-white' : 'text-gray-400'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6">
          <ErrorMessage 
            message={error}
            onRetry={fetchPlaylists}
          />
        </div>
      )}

      {/* Playlists Grid */}
      {filteredPlaylists.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
            <Plus className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No playlists found</h3>
          <p className="text-gray-400 mb-6">
            {searchQuery ? 'Try a different search term' : 'Create your first playlist to get started'}
          </p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-6 py-3 bg-primary hover:bg-primary/80 rounded-full text-white transition"
          >
            Create Playlist
          </button>
        </div>
      ) : (
        <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'space-y-4'} gap-4 md:gap-6`}>
          {filteredPlaylists.map((playlist) => (
            viewMode === 'grid' ? (
              <div key={playlist.id} className="relative">
                <PlaylistCard
                  playlist={playlist}
                  onMenuClick={(pl, e) => {
                    e.preventDefault();
                    setEditingPlaylist(pl);
                  }}
                />
                <div className="absolute top-4 right-4 z-10">
                  <PlaylistMenu
                    playlist={playlist}
                    onEdit={setEditingPlaylist}
                    onDelete={handleDeletePlaylist}
                  />
                </div>
              </div>
            ) : (
              // List View
              <div
                key={playlist.id}
                className="flex items-center gap-4 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-800/70 transition"
              >
                {/* Cover */}
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
                  {playlist.cover_image ? (
                    <img
                      src={playlist.cover_image}
                      alt={playlist.name}
                      className="w-full h-full rounded-lg object-cover"
                    />
                  ) : (
                    <span className="text-2xl">🎵</span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white truncate">{playlist.name}</h3>
                  <p className="text-gray-400 text-sm truncate">
                    {playlist.description || 'No description'}
                  </p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                    <span>{playlist.track_count} tracks</span>
                    <span>•</span>
                    <span>{playlist.is_public ? 'Public' : 'Private'}</span>
                    <span>•</span>
                    <span>Updated {new Date(playlist.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <PlaylistMenu
                    playlist={playlist}
                    onEdit={setEditingPlaylist}
                    onDelete={handleDeletePlaylist}
                  />
                </div>
              </div>
            )
          ))}
        </div>
      )}

      {/* Create/Edit Form */}
      {showCreateForm && (
        <PlaylistForm
          onSubmit={handleCreatePlaylist}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {editingPlaylist && (
        <PlaylistForm
          initialData={editingPlaylist}
          onSubmit={(formData) => handleUpdatePlaylist(editingPlaylist.id, formData)}
          onCancel={() => setEditingPlaylist(null)}
        />
      )}
    </div>
  );
};

export default Playlists;