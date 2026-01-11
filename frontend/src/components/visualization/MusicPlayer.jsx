import React, { useState, useRef, useEffect } from 'react'
import { Upload, Heart, Music, Play, Pause } from 'lucide-react'
import { Waveform } from './Waveform'
import { PlayerControls } from './PlayerControls'
import { VolumeSlider } from './VolumeSlider'
import { TrackInfo } from './TrackInfo'
import axios from 'axios'

/**
 * Enhanced MusicPlayer Component
 * Now works with real-world music streaming and has like functionality
 */
export const MusicPlayer = () => {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [trackName, setTrackName] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentTrack, setCurrentTrack] = useState(null)
  const [isLiked, setIsLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(0)
  const [tracks, setTracks] = useState([])
  const [waveformData, setWaveformData] = useState([])

  // Fetch real-world music tracks on component mount
  useEffect(() => {
    fetchRealWorldTracks()
  }, [])

  const fetchRealWorldTracks = async () => {
    try {
      setIsLoading(true)
      const response = await axios.get('http://localhost:5000/api/music/direct/tracks')
      
      if (response.data.success) {
        const fetchedTracks = response.data.tracks
        setTracks(fetchedTracks)
        
        // Set first track as default
        if (fetchedTracks.length > 0 && !currentTrack) {
          loadTrack(fetchedTracks[0])
        }
      }
    } catch (error) {
      console.error('Error fetching tracks:', error)
      // Fallback to sample tracks
      setTracks(getFallbackTracks())
    } finally {
      setIsLoading(false)
    }
  }

  const getFallbackTracks = () => {
    return [
      {
        id: 1,
        title: "Blinding Lights",
        artist: "The Weeknd",
        album: "After Hours",
        genre: "Synth-pop",
        duration: 200,
        audio_url: "http://localhost:5000/api/music/stream/1",
        cover_image: "https://upload.wikimedia.org/wikipedia/en/c/c1/The_Weeknd_-_Blinding_Lights.png",
        play_count: 2850000000,
        likes: 12000000,
        bpm: 171,
        waveform_data: [0.1, 0.3, 0.5, 0.8, 1.0, 0.9, 0.7, 0.4, 0.2, 0.1]
      },
      // Add more fallback tracks...
    ]
  }

  // Load a track from the real-world data
  const loadTrack = (track) => {
    if (!track) return

    setCurrentTrack(track)
    setTrackName(`${track.title} - ${track.artist}`)
    setLikesCount(track.likes)
    setWaveformData(track.waveform_data || generateWaveformData())
    
    // Check if track is liked
    const likedTracks = JSON.parse(localStorage.getItem('likedTracks') || '[]')
    setIsLiked(likedTracks.includes(track.id))

    // Load audio
    if (audioRef.current) {
      audioRef.current.src = track.audio_url
      setCurrentTime(0)
      
      // Auto-play if currently playing
      if (isPlaying) {
        audioRef.current.play().catch(console.error)
      }
    }
  }

  const generateWaveformData = () => {
    // Generate random waveform data if not provided
    return Array.from({ length: 60 }, () => Math.random() * 0.8 + 0.2)
  }

  // Handle file selection (local files)
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsLoading(true)
    const url = URL.createObjectURL(file)

    if (audioRef.current) {
      audioRef.current.src = url
      setTrackName(file.name.replace(/\.[^/.]+$/, '')) // Remove file extension
      setCurrentTime(0)
      setCurrentTrack(null) // Clear real-world track
      setIsLiked(false)
    }

    setIsLoading(false)
  }

  // Handle play/pause toggle
  const handlePlayPause = async () => {
    if (!audioRef.current) return

    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      try {
        await audioRef.current.play()
        setIsPlaying(true)
      } catch (err) {
        console.error('Error playing audio:', err)
        setIsPlaying(false)
      }
    }
  }

  // Handle like/unlike
  const handleLike = async () => {
    if (!currentTrack) return

    try {
      const response = await axios.post(`http://localhost:5000/api/music/direct/tracks/${currentTrack.id}/like`)
      
      if (response.data.success) {
        const newLiked = !isLiked
        setIsLiked(newLiked)
        setLikesCount(response.data.likes)
        
        // Save to localStorage
        const likedTracks = JSON.parse(localStorage.getItem('likedTracks') || '[]')
        if (newLiked && !likedTracks.includes(currentTrack.id)) {
          likedTracks.push(currentTrack.id)
        } else if (!newLiked) {
          const index = likedTracks.indexOf(currentTrack.id)
          if (index > -1) likedTracks.splice(index, 1)
        }
        localStorage.setItem('likedTracks', JSON.stringify(likedTracks))
      }
    } catch (error) {
      console.error('Error liking track:', error)
      // Fallback: update UI anyway
      setIsLiked(!isLiked)
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1)
    }
  }

  // Handle restart
  const handleRestart = () => {
    if (!audioRef.current) return
    audioRef.current.currentTime = 0
    setCurrentTime(0)
  }

  // Handle next track
  const handleNextTrack = () => {
    if (!currentTrack || tracks.length === 0) return
    
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id)
    const nextIndex = (currentIndex + 1) % tracks.length
    loadTrack(tracks[nextIndex])
  }

  // Handle previous track
  const handlePrevTrack = () => {
    if (!currentTrack || tracks.length === 0) return
    
    const currentIndex = tracks.findIndex(t => t.id === currentTrack.id)
    const prevIndex = currentIndex === 0 ? tracks.length - 1 : currentIndex - 1
    loadTrack(tracks[prevIndex])
  }

  // Update progress as audio plays
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const updateProgress = () => {
      setCurrentTime(audio.currentTime)
    }

    const updateDuration = () => {
      setDuration(audio.duration)
    }

    const handleEnded = () => {
      setIsPlaying(false)
      // Auto-play next track if available
      if (currentTrack && tracks.length > 0) {
        setTimeout(() => {
          handleNextTrack()
          if (audioRef.current) {
            audioRef.current.play().catch(console.error)
            setIsPlaying(true)
          }
        }, 1000)
      }
    }

    audio.addEventListener('timeupdate', updateProgress)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('play', () => setIsPlaying(true))
    audio.addEventListener('pause', () => setIsPlaying(false))

    return () => {
      audio.removeEventListener('timeupdate', updateProgress)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('play', () => setIsPlaying(true))
      audio.removeEventListener('pause', () => setIsPlaying(false))
    }
  }, [currentTrack, tracks])

  // Update volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  // Handle seeking
  const handleProgressChange = (time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  const formatNumber = (num) => {
    if (num >= 1000000000) return `${(num / 1000000000).toFixed(1)}B`
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8 bg-gradient-to-b from-gray-900 to-black">
      {/* Main Player Card */}
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700/50 bg-slate-900/90 p-8 backdrop-blur shadow-2xl">
        
        {/* Track Header with Like Button */}
        {currentTrack && (
          <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-indigo-900/30 to-pink-900/30 rounded-lg">
            <div className="flex items-center gap-4">
              <img 
                src={currentTrack.cover_image} 
                alt={currentTrack.title}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div>
                <h3 className="text-xl font-bold text-white">{currentTrack.title}</h3>
                <p className="text-slate-300">{currentTrack.artist}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-1 bg-slate-800 rounded-full text-slate-300">
                    {currentTrack.genre}
                  </span>
                  <span className="text-xs text-slate-400">
                    {currentTrack.bpm} BPM
                  </span>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition ${isLiked ? 'bg-pink-900/50' : 'bg-slate-800 hover:bg-slate-700'}`}
            >
              <Heart 
                className={`w-5 h-5 ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-slate-400'}`}
              />
              <span className="text-white font-medium">
                {formatNumber(likesCount)}
              </span>
            </button>
          </div>
        )}

        {/* Waveform Visualization */}
        <div className="mb-8 overflow-hidden rounded-lg bg-gradient-to-r from-slate-800/50 to-slate-900/50 p-4">
          <Waveform
            isPlaying={isPlaying}
            audioRef={audioRef}
            barCount={60}
            height={120}
            className="h-32"
            waveformData={waveformData}
          />
        </div>

        {/* Track Info Section */}
        <div className="mb-8">
          <TrackInfo
            trackName={trackName || "Select a track to play"}
            currentTime={currentTime}
            duration={duration}
            onProgressChange={handleProgressChange}
          />
        </div>

        {/* Player Controls with Next/Previous */}
        <div className="mb-8 flex items-center justify-center gap-4">
          <button
            onClick={handlePrevTrack}
            disabled={tracks.length === 0}
            className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="rotate-180">▶</div>
          </button>
          
          <PlayerControls
            isPlaying={isPlaying}
            onPlayPause={handlePlayPause}
            onRestart={handleRestart}
            disabled={!trackName}
          />
          
          <button
            onClick={handleNextTrack}
            disabled={tracks.length === 0}
            className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ▶
          </button>
        </div>

        {/* Volume Control */}
        <div className="mb-8 flex justify-center">
          <VolumeSlider volume={volume} onVolumeChange={setVolume} />
        </div>

        {/* Track Selection */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Music className="w-5 h-5" />
            Real-World Tracks
          </h3>
          
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {tracks.map((track) => (
              <div
                key={track.id}
                onClick={() => loadTrack(track)}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${currentTrack?.id === track.id ? 'bg-indigo-900/30 border border-indigo-700/50' : 'bg-slate-800/30 hover:bg-slate-800/50'}`}
              >
                <div className="relative">
                  <img 
                    src={track.cover_image} 
                    alt={track.title}
                    className="w-12 h-12 rounded object-cover"
                  />
                  {currentTrack?.id === track.id && isPlaying && (
                    <div className="absolute inset-0 bg-black/60 rounded flex items-center justify-center">
                      <div className="w-6 h-6">
                        <div className="flex gap-1">
                          <div className="w-1 bg-indigo-400 animate-bounce" style={{height: '60%'}}></div>
                          <div className="w-1 bg-indigo-400 animate-bounce" style={{animationDelay: '0.1s', height: '80%'}}></div>
                          <div className="w-1 bg-indigo-400 animate-bounce" style={{animationDelay: '0.2s', height: '100%'}}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-white truncate">{track.title}</h4>
                  <p className="text-sm text-slate-400 truncate">{track.artist}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">
                    {Math.floor(track.duration / 60)}:{String(Math.floor(track.duration % 60)).padStart(2, '0')}
                  </span>
                  <Heart 
                    className={`w-4 h-4 ${JSON.parse(localStorage.getItem('likedTracks') || '[]').includes(track.id) ? 'fill-pink-500 text-pink-500' : 'text-slate-600'}`}
                  />
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="text-center py-4">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                <p className="text-slate-400 mt-2">Loading tracks...</p>
              </div>
            )}
          </div>
        </div>

        {/* File Input Section */}
        <div className="space-y-4 border-t border-slate-700/50 pt-6">
          <label
            htmlFor="file-input"
            className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-slate-600 bg-slate-800/30 py-6 px-4 transition-all duration-200 hover:border-blue-400 hover:bg-slate-800/50"
          >
            <Upload size={28} className="text-blue-400" />
            <div className="text-center">
              <p className="font-medium text-white">
                {isLoading ? 'Loading...' : 'Or upload your own audio file'}
              </p>
              <p className="text-sm text-slate-400">
                Supports MP3, WAV, OGG, M4A
              </p>
            </div>
          </label>

          <input
            id="file-input"
            type="file"
            accept="audio/*"
            onChange={handleFileSelect}
            disabled={isLoading}
            className="hidden"
            aria-label="Select audio file"
          />

          {trackName && !currentTrack && (
            <p className="text-center text-sm text-slate-400">
              ✓ Playing: <span className="text-slate-200">{trackName}</span>
            </p>
          )}

          {/* Stats */}
          {currentTrack && (
            <div className="grid grid-cols-3 gap-4 pt-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">
                  {formatNumber(currentTrack.play_count)}
                </div>
                <div className="text-xs text-slate-400">Plays</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-pink-500">
                  {formatNumber(likesCount)}
                </div>
                <div className="text-xs text-slate-400">Likes</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-500">
                  {currentTrack.bpm}
                </div>
                <div className="text-xs text-slate-400">BPM</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio ref={audioRef} crossOrigin="anonymous" />
    </div>
  )
}