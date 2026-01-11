// import React from 'react'
// import { Play, Heart, MoreVertical } from 'lucide-react'
// import { usePlayer } from '../context/PlayerContext'

// const MusicList = ({ tracks, category = null }) => {
//   const { playTrack, currentTrack, isPlaying } = usePlayer()

//   // Filter by category if provided
//   const filteredTracks = category 
//     ? tracks.filter(track => track.genre === category)
//     : tracks

//   const formatDuration = (seconds) => {
//     const mins = Math.floor(seconds / 60)
//     const secs = Math.floor(seconds % 60)
//     return `${mins}:${secs.toString().padStart(2, '0')}`
//   }

//   return (
//     <div className="space-y-2">
//       <h2 className="text-2xl font-bold text-white mb-4">
//         {category ? `${category} Music` : 'All Music'}
//         <span className="text-gray-400 text-sm ml-2">({filteredTracks.length} tracks)</span>
//       </h2>

//       {filteredTracks.length === 0 ? (
//         <div className="text-center py-12">
//           <p className="text-gray-400">No tracks found in this category</p>
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           {filteredTracks.map((track) => (
//             <div
//               key={track.id}
//               className={`group bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/70 transition-all duration-300 cursor-pointer ${
//                 currentTrack?.id === track.id ? 'ring-2 ring-primary' : ''
//               }`}
//               onClick={() => playTrack(track)}
//             >
//               <div className="flex items-start gap-4">
//                 {/* Album Art */}
//                 <div className="relative">
//                   <img
//                     src={track.cover_image}
//                     alt={track.title}
//                     className="w-16 h-16 rounded-lg object-cover"
//                   />
//                   <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
//                     <Play className="w-8 h-8 text-white" fill="white" />
//                   </div>
//                 </div>

//                 {/* Track Info */}
//                 <div className="flex-1 min-w-0">
//                   <h3 className="font-semibold text-white truncate">
//                     {track.title}
//                   </h3>
//                   <p className="text-gray-400 text-sm truncate">
//                     {track.artist}
//                   </p>
//                   <div className="flex items-center gap-3 mt-2">
//                     <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300">
//                       {track.genre}
//                     </span>
//                     <span className="text-xs text-gray-500">
//                       {formatDuration(track.duration)}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Actions */}
//                 <div className="flex items-center gap-2">
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation()
//                       // Like functionality
//                     }}
//                     className="p-1 hover:bg-gray-700 rounded-full transition"
//                   >
//                     <Heart className="w-4 h-4 text-gray-400" />
//                   </button>
//                   <button
//                     onClick={(e) => e.stopPropagation()}
//                     className="p-1 hover:bg-gray-700 rounded-full transition"
//                   >
//                     <MoreVertical className="w-4 h-4 text-gray-400" />
//                   </button>
//                 </div>
//               </div>

//               {/* Play Count & Likes */}
//               <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
//                 <span>▶️ {track.play_count.toLocaleString()} plays</span>
//                 <span>❤️ {track.likes.toLocaleString()} likes</span>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   )
// }

// export default MusicList

import React, { useState, useEffect } from 'react';
import { Play, Heart, MoreVertical, Clock } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import axios from 'axios';

const MusicList = ({ category = null }) => {
    const [tracks, setTracks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { playTrack, currentTrack, isPlaying } = usePlayer();

    useEffect(() => {
        fetchTracks();
    }, []);

    // const fetchTracks = async () => {
    //     try {
    //         setLoading(true);
    //         setError(null);

    //         // Try your Flask backend endpoint
    //         const response = await axios.get('http://localhost:5000/api/music/tracks');

    //         // Handle different response formats
    //         const data = response.data;
    //         console.log('Music API response:', data);

    //         if (data.success && data.tracks) {
    //             setTracks(data.tracks);
    //         } else if (Array.isArray(data)) {
    //             setTracks(data);
    //         } else if (data.tracks && Array.isArray(data.tracks)) {
    //             setTracks(data.tracks);
    //         } else {
    //             // Fallback to mock data
    //             console.log('Using fallback music data');
    //             setTracks(generateMockTracks());
    //         }

    //     } catch (error) {
    //         console.error('Error fetching tracks:', error);
    //         setError('Failed to load music. Using sample data.');
    //         // Fallback to mock data
    //         setTracks(generateMockTracks());
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    // Generate mock tracks for fallback
    const generateMockTracks = () => {
        return Array.from({ length: 12 }, (_, i) => ({
            id: i + 1,
            title: `Song Title ${i + 1}`,
            artist: `Artist ${i + 1}`,
            album: `Album ${Math.floor(i / 3) + 1}`,
            genre: ['Pop', 'Rock', 'Hip Hop', 'Electronic', 'Jazz'][i % 5],
            duration: 180 + (i * 30), // 3-7 minutes
            audio_url: `http://localhost:5000/api/music/stream/${i + 1}`,
            cover_image: `https://picsum.photos/300/300?music=${i}`,
            play_count: Math.floor(Math.random() * 1000),
            likes: Math.floor(Math.random() * 500),
            created_at: new Date(Date.now() - i * 86400000).toISOString()
        }));
    };

    const fetchTracks = async () => {
        try {
            setLoading(true);
            setError(null);

            // This is a dummy implementation - use your actual API call
            const mockTracks = [
                { id: 1, title: 'Sample Track 1', artist: 'Artist 1', genre: 'Pop', duration: 180 },
                { id: 2, title: 'Sample Track 2', artist: 'Artist 2', genre: 'Rock', duration: 240 },
                { id: 3, title: 'Sample Track 3', artist: 'Artist 3', genre: 'Hip Hop', duration: 200 },
            ];

            setTracks(mockTracks);
            setLoading(false);
            return mockTracks;
        } catch (error) {
            setError('Failed to fetch tracks');
            setLoading(false);
            return [];
        }
    };

    // Add fetchPodcasts function
    const fetchPodcasts = async () => {
        try {
            setLoading(true);
            setError(null);

            const mockPodcasts = [
                { id: 1, title: 'Sample Podcast 1', author: 'Host 1', category: 'Technology' },
                { id: 2, title: 'Sample Podcast 2', author: 'Host 2', category: 'News' },
            ];

            setPodcasts(mockPodcasts);
            setLoading(false);
            return mockPodcasts;
        } catch (error) {
            setError('Failed to fetch podcasts');
            setLoading(false);
            return [];
        }
    };

    // Filter by category if provided
    const filteredTracks = category
        ? tracks.filter(track => track.genre === category)
        : tracks;

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
                <p className="text-gray-400">Loading music...</p>
            </div>
        );
    }

    if (error && tracks.length === 0) {
        return (
            <div className="bg-red-900/20 border border-red-800 rounded-xl p-6">
                <div className="flex items-start gap-3">
                    <div className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5">⚠️</div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-white mb-1">Error Loading Music</h3>
                        <p className="text-gray-300 mb-4">{error}</p>
                        <button
                            onClick={fetchTracks}
                            className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-white transition"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                    {category ? `${category} Music` : 'All Music'}
                    <span className="text-gray-400 text-sm ml-2">({filteredTracks.length} tracks)</span>
                </h2>

                {error && (
                    <div className="text-sm text-yellow-400 bg-yellow-900/30 px-3 py-1 rounded">
                        ⚠️ {error}
                    </div>
                )}
            </div>

            {filteredTracks.length === 0 ? (
                <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
                        <Clock className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-400">No tracks found{category ? ` in ${category}` : ''}</p>
                    <button
                        onClick={fetchTracks}
                        className="mt-4 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition"
                    >
                        Refresh
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTracks.map((track) => (
                        <div
                            key={track.id}
                            className={`group bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/70 transition-all duration-300 cursor-pointer ${currentTrack?.id === track.id && isPlaying ? 'ring-2 ring-primary' : ''
                                }`}
                            onClick={() => playTrack(track)}
                        >
                            <div className="flex items-start gap-4">
                                {/* Album Art */}
                                <div className="relative">
                                    <img
                                        src={track.cover_image || 'https://picsum.photos/300/300?music'}
                                        alt={track.title}
                                        className="w-16 h-16 rounded-lg object-cover"
                                        onError={(e) => {
                                            e.target.src = 'https://picsum.photos/300/300?music';
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                        <Play className="w-8 h-8 text-white" fill="white" />
                                    </div>
                                </div>

                                {/* Track Info */}
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-white truncate group-hover:text-primary transition">
                                        {track.title}
                                    </h3>
                                    <p className="text-gray-400 text-sm truncate">
                                        {track.artist}
                                    </p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300">
                                            {track.genre || 'Unknown'}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {formatDuration(track.duration || 0)}
                                        </span>
                                        {track.created_at && (
                                            <span className="text-xs text-gray-500">
                                                {formatDate(track.created_at)}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            // Like functionality
                                            console.log('Liked:', track.title);
                                        }}
                                        className="p-1 hover:bg-gray-700 rounded-full transition"
                                    >
                                        <Heart className="w-4 h-4 text-gray-400" />
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            // More options
                                            console.log('More options for:', track.title);
                                        }}
                                        className="p-1 hover:bg-gray-700 rounded-full transition"
                                    >
                                        <MoreVertical className="w-4 h-4 text-gray-400" />
                                    </button>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                    ▶️ {(track.play_count || 0).toLocaleString()} plays
                                </span>
                                <span className="flex items-center gap-1">
                                    ❤️ {(track.likes || 0).toLocaleString()} likes
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MusicList;