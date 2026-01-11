import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { 
  Play, 
  Pause, 
  MoreVertical, 
  ChevronLeft,
  Plus,
  Share2,
  Edit,
  Trash2,
  ListMusic,
  Users,
  Clock,
  X,
  Heart,
  Shuffle,
  Download,
  Repeat
} from 'lucide-react'
import { usePlayer } from '../context/PlayerContext'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const PlaylistDetail = () => {
  const { id } = useParams()
  const [playlist, setPlaylist] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showAddTrack, setShowAddTrack] = useState(false)
  const [availableTracks, setAvailableTracks] = useState([])
  const [selectedTracks, setSelectedTracks] = useState([])
  const [playlistLiked, setPlaylistLiked] = useState(false)

  const { 
    currentTrack, 
    isPlaying, 
    playTrack, 
    togglePlay,
    addToQueue,
    tracks: allTracks 
  } = usePlayer()

  // Use proxy or relative path to avoid CORS
  const API_BASE = '/api'  // Vite will proxy to http://localhost:5000/api

  // Real-world playlist data
  const REAL_WORLD_PLAYLISTS = {
    1: {
      id: 1,
      name: "Chill Vibes",
      description: "Relaxing lofi beats and ambient music for studying and working",
      category: "Study & Focus",
      mood: "Calm",
      is_public: true,
      cover_image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=400&fit=crop",
      track_count: 15,
      owner_name: "MusicApp",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      duration: "1h 25m",
      followers: 12500,
      likes: 8900,
      color: "from-blue-500/20 to-teal-500/20"
    },
    2: {
      id: 2,
      name: "Workout Energy",
      description: "High-energy tracks to power through your workouts",
      category: "Fitness",
      mood: "Energetic",
      is_public: true,
      cover_image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=400&fit=crop",
      track_count: 20,
      owner_name: "FitnessPro",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      duration: "1h 45m",
      followers: 23000,
      likes: 18500,
      color: "from-red-500/20 to-orange-500/20"
    },
    3: {
      id: 3,
      name: "Jazz Classics",
      description: "Timeless jazz standards from legendary artists",
      category: "Jazz",
      mood: "Sophisticated",
      is_public: true,
      cover_image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400&h=400&fit=crop",
      track_count: 18,
      owner_name: "JazzLover",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      duration: "2h 10m",
      followers: 8900,
      likes: 7600,
      color: "from-amber-500/20 to-yellow-500/20"
    }
  }

  // Real-world tracks
  const REAL_WORLD_TRACKS = {
    1: [
      { id: 101, title: "Midnight City", artist: "M83", duration: 244, genre: "Synthwave", plays: 1250000, cover_image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop" },
      { id: 102, title: "Holocene", artist: "Bon Iver", duration: 337, genre: "Indie Folk", plays: 890000, cover_image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=200&h=200&fit=crop" },
      { id: 103, title: "Riverside", artist: "Agnes Obel", duration: 218, genre: "Classical", plays: 670000, cover_image: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200&h=200&fit=crop" },
      { id: 104, title: "Flume", artist: "Bon Iver", duration: 223, genre: "Indie Folk", plays: 540000, cover_image: "https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=200&h=200&fit=crop" },
      { id: 105, title: "First Breath After Coma", artist: "Explosions in the Sky", duration: 567, genre: "Post-Rock", plays: 420000, cover_image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=200&h=200&fit=crop" }
    ]
  }

  // Fetch playlist details with CORS handling
  const fetchPlaylist = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log(`Fetching playlist ${id}...`)
      
      // Try API first
      const response = await fetch(`${API_BASE}/playlists/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('API response:', data)
        
        if (data.playlist) {
          setPlaylist(data.playlist)
        } else if (data) {
          setPlaylist(data)
        } else {
          throw new Error('Invalid response format')
        }
      } else {
        // Fallback to real-world data
        console.log('API failed, using mock data')
        useRealWorldPlaylist(id)
      }
      
    } catch (err) {
      console.error('Error fetching playlist:', err)
      // Fallback to real-world data
      useRealWorldPlaylist(id)
      setError('Using offline playlist data')
    } finally {
      setLoading(false)
    }
  }

  const useRealWorldPlaylist = (playlistId) => {
    const playlistData = REAL_WORLD_PLAYLISTS[playlistId] || REAL_WORLD_PLAYLISTS[1]
    const tracksData = REAL_WORLD_TRACKS[playlistId] || REAL_WORLD_TRACKS[1]
    
    const formattedTracks = tracksData.map((track, index) => ({
      id: track.id,
      track: {
        ...track,
        cover_image: track.cover_image || `https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop&random=${track.id}`
      },
      added_at: new Date(Date.now() - index * 86400000).toISOString(),
      position: index + 1
    }))
    
    setPlaylist({
      ...playlistData,
      tracks: formattedTracks,
      track_count: formattedTracks.length
    })
  }

  // Add tracks to playlist - MOCK VERSION
  const handleAddTracks = async () => {
    try {
      // Mock API response
      const mockResponse = {
        success: true,
        added: selectedTracks,
        message: `Successfully added ${selectedTracks.length} tracks to playlist`
      }
      
      alert(`Added ${selectedTracks.length} tracks to playlist!`)
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Update UI with new tracks
      if (playlist && selectedTracks.length > 0) {
        const newTracks = availableTracks
          .filter(track => selectedTracks.includes(track.id))
          .map((track, index) => ({
            id: playlist.tracks.length + index + 1000,
            track: {
              ...track,
              cover_image: track.cover_image || `https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop&track=${track.id}`
            },
            added_at: new Date().toISOString(),
            position: playlist.tracks.length + index + 1
          }))
        
        setPlaylist(prev => ({
          ...prev,
          tracks: [...prev.tracks, ...newTracks],
          track_count: prev.track_count + newTracks.length,
          updated_at: new Date().toISOString()
        }))
      }
      
      setShowAddTrack(false)
      setSelectedTracks([])
      
    } catch (err) {
      console.error('Error adding tracks:', err)
      alert('Failed to add tracks. Please try again.')
    }
  }

  // Remove track from playlist - MOCK VERSION
  const handleRemoveTrack = async (trackId) => {
    try {
      // Update local state immediately
      setPlaylist(prev => ({
        ...prev,
        tracks: prev.tracks.filter(t => t.track.id !== trackId),
        track_count: prev.track_count - 1
      }))
      
      // Show success message
      alert('Track removed from playlist')
      
    } catch (err) {
      console.error('Error removing track:', err)
      alert('Failed to remove track. Please try again.')
    }
  }

  // Play all tracks
  const handlePlayAll = () => {
    if (!playlist?.tracks?.length) return
    
    // Clear current queue and add all playlist tracks
    playlist.tracks.forEach(trackItem => {
      if (trackItem.track) {
        addToQueue(trackItem.track, 'track')
      }
    })
    
    // Play first track
    const firstTrack = playlist.tracks[0]?.track
    if (firstTrack) {
      playTrack(firstTrack)
    }
  }

  // Shuffle playlist
  const handleShuffle = () => {
    if (!playlist?.tracks?.length) return
    
    // Shuffle tracks
    const shuffledTracks = [...playlist.tracks]
      .sort(() => Math.random() - 0.5)
      .map((item, index) => ({
        ...item,
        position: index + 1
      }))
    
    setPlaylist(prev => ({
      ...prev,
      tracks: shuffledTracks
    }))
    
    // Play first track
    const firstTrack = shuffledTracks[0]?.track
    if (firstTrack) {
      playTrack(firstTrack)
    }
  }

  // Format duration
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Calculate total duration
  const totalDuration = playlist?.tracks?.reduce((total, item) => 
    total + (item.track?.duration || 0), 0
  ) || 0

  const formatTotalDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  // Handle like playlist
  const handleLikePlaylist = () => {
    setPlaylistLiked(!playlistLiked)
    setPlaylist(prev => ({
      ...prev,
      likes: playlistLiked ? prev.likes - 1 : prev.likes + 1
    }))
  }

  // Handle download playlist
  const handleDownloadPlaylist = () => {
    alert('Download feature would be implemented in production!')
  }

  useEffect(() => {
    fetchPlaylist()
  }, [id])

  useEffect(() => {
    // Get tracks not already in playlist
    if (allTracks.length > 0 && playlist?.tracks) {
      const playlistTrackIds = new Set(playlist.tracks.map(t => t.track.id))
      const available = allTracks.filter(track => !playlistTrackIds.has(track.id))
      
      // If no tracks available, show sample tracks
      if (available.length === 0) {
        const sampleTracks = [
          { id: 1001, title: "New Discovery", artist: "Unknown Artist", duration: 240, genre: "Electronic", cover_image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=200&h=200&fit=crop" },
          { id: 1002, title: "Summer Vibes", artist: "Chillwave", duration: 210, genre: "Chillout", cover_image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=200&h=200&fit=crop" },
          { id: 1003, title: "Midnight Drive", artist: "Synthpop", duration: 280, genre: "Synthwave", cover_image: "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=200&h=200&fit=crop" }
        ]
        setAvailableTracks(sampleTracks)
      } else {
        setAvailableTracks(available)
      }
    }
  }, [allTracks, playlist])

  if (loading && !playlist) {
    return (
      <div className="min-h-screen bg-dark pt-20 px-6">
        <LoadingSpinner text="Loading playlist..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark pt-20 px-4 md:px-6">
      {/* Back Button */}
      <div className="mb-6">
        <Link
          to="/playlists"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Playlists</span>
        </Link>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6">
          <ErrorMessage 
            message={error}
            onRetry={fetchPlaylist}
          />
        </div>
      )}

      {/* Playlist Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          {/* Cover Image */}
          <div className="md:w-72 md:h-72 w-full aspect-square">
            <div className={`w-full h-full rounded-2xl bg-gradient-to-br ${playlist?.color || 'from-primary/20 to-purple-500/20'} flex items-center justify-center overflow-hidden shadow-2xl`}>
              {playlist?.cover_image ? (
                <img
                  src={playlist.cover_image}
                  alt={playlist.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-8">
                  <div className="text-6xl mb-4">🎵</div>
                  <span className="text-white text-lg">{playlist?.track_count || 0} tracks</span>
                </div>
              )}
            </div>
          </div>

          {/* Playlist Info */}
          <div className="flex-1">
            <div className="mb-4">
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="inline-block px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                  {playlist?.is_public ? 'Public Playlist' : 'Private Playlist'}
                </span>
                <span className="inline-block px-3 py-1 bg-primary/20 rounded-full text-sm text-primary">
                  {playlist?.category || 'Music'}
                </span>
                <span className="inline-block px-3 py-1 bg-gray-800 rounded-full text-sm text-gray-300">
                  {playlist?.mood || 'Various Moods'}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
                {playlist?.name}
              </h1>
              
              <p className="text-gray-300 text-lg mb-4">
                {playlist?.description || 'No description'}
              </p>
              
              <div className="flex items-center gap-6 text-gray-400">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{playlist?.owner_name || 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ListMusic className="w-5 h-5" />
                  <span>{playlist?.track_count || 0} tracks</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{playlist?.duration || formatTotalDuration(totalDuration)}</span>
                </div>
                {playlist?.followers && (
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span>{playlist.followers.toLocaleString()} followers</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={handlePlayAll}
                className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/80 rounded-full text-white transition font-semibold"
              >
                {currentTrack?.id === playlist?.tracks[0]?.track?.id && isPlaying ? (
                  <>
                    <Pause className="w-5 h-5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" fill="currentColor" />
                    <span>Play All</span>
                  </>
                )}
              </button>
              
              <button
                onClick={handleShuffle}
                className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-full text-white transition"
              >
                <Shuffle className="w-5 h-5" />
                <span>Shuffle</span>
              </button>
              
              <button
                onClick={() => setShowAddTrack(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-full text-white transition"
              >
                <Plus className="w-5 h-5" />
                <span>Add Tracks</span>
              </button>
              
              <button
                onClick={handleLikePlaylist}
                className={`flex items-center gap-2 px-6 py-3 rounded-full transition ${
                  playlistLiked 
                    ? 'bg-pink-500/20 text-pink-400 hover:bg-pink-500/30' 
                    : 'bg-gray-800 text-white hover:bg-gray-700'
                }`}
              >
                <Heart className={`w-5 h-5 ${playlistLiked ? 'fill-current' : ''}`} />
                <span>{playlistLiked ? 'Liked' : 'Like'}</span>
              </button>
              
              <button
                onClick={handleDownloadPlaylist}
                className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-full text-white transition"
              >
                <Download className="w-5 h-5" />
                <span>Download</span>
              </button>
              
              <button className="flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-full text-white transition">
                <Share2 className="w-5 h-5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tracks List */}
      <div className="bg-gray-900/50 rounded-xl overflow-hidden mb-12">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-white">Playlist Tracks</h2>
          <p className="text-gray-400 text-sm mt-1">
            {playlist?.track_count || 0} songs • {formatTotalDuration(totalDuration)}
          </p>
        </div>

        {!playlist?.tracks?.length ? (
          <div className="p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
              <Plus className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No tracks yet</h3>
            <p className="text-gray-400 mb-6">Add your favorite tracks to this playlist</p>
            <button
              onClick={() => setShowAddTrack(true)}
              className="px-6 py-3 bg-primary hover:bg-primary/80 rounded-full text-white transition"
            >
              Add Tracks
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {playlist.tracks.map((item, index) => (
              <div
                key={item.id}
                className={`flex items-center gap-4 p-4 hover:bg-gray-800/50 transition group ${
                  currentTrack?.id === item.track?.id ? 'bg-primary/10' : ''
                }`}
              >
                {/* Track Number */}
                <div className="w-8 text-center">
                  {currentTrack?.id === item.track?.id && isPlaying ? (
                    <div className="w-6 h-6 mx-auto relative">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-6 bg-primary rounded-full animate-pulse"></div>
                      </div>
                    </div>
                  ) : (
                    <span className="text-gray-400 group-hover:hidden">{index + 1}</span>
                  )}
                  <button
                    onClick={() => {
                      if (currentTrack?.id === item.track?.id && isPlaying) {
                        togglePlay()
                      } else if (item.track) {
                        playTrack(item.track)
                      }
                    }}
                    className="hidden group-hover:block mx-auto p-1 hover:bg-gray-700 rounded-full transition"
                  >
                    {currentTrack?.id === item.track?.id && isPlaying ? (
                      <Pause className="w-4 h-4 text-primary" />
                    ) : (
                      <Play className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </div>

                {/* Cover */}
                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                  {item.track?.cover_image ? (
                    <img
                      src={item.track.cover_image}
                      alt={item.track.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-lg">♪</span>
                    </div>
                  )}
                </div>

                {/* Track Info */}
                <div className="flex-1 min-w-0">
                  <h3 className={`font-medium truncate ${
                    currentTrack?.id === item.track?.id ? 'text-primary' : 'text-white'
                  }`}>
                    {item.track?.title || 'Unknown Track'}
                  </h3>
                  <p className="text-gray-400 text-sm truncate">
                    {item.track?.artist || 'Unknown Artist'}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300">
                      {item.track?.genre || 'Unknown'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatDuration(item.track?.duration || 0)}
                    </span>
                    {item.track?.plays && (
                      <span className="text-xs text-gray-500">
                        {item.track.plays.toLocaleString()} plays
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleRemoveTrack(item.track?.id)}
                    className="p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-900/30 rounded-full"
                    title="Remove from playlist"
                  >
                    <X className="w-5 h-5 text-gray-400 hover:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Tracks Modal */}
      {showAddTrack && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-800">
              <h2 className="text-xl font-bold text-white">Add Tracks to Playlist</h2>
              <button
                onClick={() => {
                  setShowAddTrack(false)
                  setSelectedTracks([])
                }}
                className="p-2 hover:bg-gray-800 rounded-full transition"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            {/* Tracks List */}
            <div className="flex-1 overflow-y-auto p-6">
              {availableTracks.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400">No tracks available to add</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {availableTracks.map((track) => (
                    <label
                      key={track.id}
                      className="flex items-center gap-4 p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition cursor-pointer group"
                    >
                      <input
                        type="checkbox"
                        checked={selectedTracks.includes(track.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTracks(prev => [...prev, track.id])
                          } else {
                            setSelectedTracks(prev => prev.filter(id => id !== track.id))
                          }
                        }}
                        className="w-5 h-5 text-primary rounded"
                      />
                      
                      <div className="w-12 h-12 rounded-lg bg-gray-700 overflow-hidden flex-shrink-0">
                        {track.cover_image && (
                          <img
                            src={track.cover_image}
                            alt={track.title}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-white truncate">{track.title}</h4>
                        <p className="text-gray-400 text-sm truncate">{track.artist}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-0.5 bg-gray-700 rounded-full text-gray-300">
                            {track.genre || 'Unknown'}
                          </span>
                        </div>
                      </div>
                      
                      <span className="text-sm text-gray-500">
                        {formatDuration(track.duration || 0)}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-800">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-gray-400">
                    {selectedTracks.length} track{selectedTracks.length !== 1 ? 's' : ''} selected
                  </span>
                  <div className="text-sm text-gray-500 mt-1">
                    {selectedTracks.length > 0 ? 
                      `${formatDuration(selectedTracks.reduce((total, id) => {
                        const track = availableTracks.find(t => t.id === id)
                        return total + (track?.duration || 0)
                      }, 0))} total duration` : 
                      'Select tracks to add'
                    }
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowAddTrack(false)
                      setSelectedTracks([])
                    }}
                    className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddTracks}
                    disabled={selectedTracks.length === 0}
                    className="px-6 py-3 bg-primary hover:bg-primary/80 rounded-lg text-white transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    Add {selectedTracks.length} Track{selectedTracks.length !== 1 ? 's' : ''}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PlaylistDetail