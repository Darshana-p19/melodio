// components/visualization/EnhancedWaveform.jsx
import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Heart, SkipBack, SkipForward, Volume2, Share2 } from 'lucide-react';
import axios from 'axios';

const EnhancedWaveform = ({ audioUrl, track, isPlaying, onPlayPause, onLike }) => {
  const canvasRef = useRef(null);
  const audioRef = useRef(null);
  const animationRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(track?.likes || 0);
  const [waveformData, setWaveformData] = useState(track?.waveform_data || []);

  // Initialize audio
  useEffect(() => {
    if (!audioUrl) return;

    audioRef.current = new Audio(audioUrl);
    audioRef.current.crossOrigin = 'anonymous';
    audioRef.current.volume = volume;

    const handleLoadedMetadata = () => {
      setDuration(audioRef.current.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audioRef.current.currentTime);
    };

    const handleEnded = () => {
      onPlayPause(false);
    };

    audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
    audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
    audioRef.current.addEventListener('ended', handleEnded);

    // Check if track is liked
    const likedTracks = JSON.parse(localStorage.getItem('likedTracks') || '[]');
    setIsLiked(likedTracks.includes(track?.id));

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.removeEventListener('ended', handleEnded);
        audioRef.current.pause();
      }
      stopVisualization();
    };
  }, [audioUrl, track]);

  // Handle play/pause
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.play().catch(console.error);
      startVisualization();
    } else {
      audioRef.current.pause();
      stopVisualization();
    }
  }, [isPlaying]);

  const startVisualization = () => {
    if (!canvasRef.current || !audioRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Create audio context if not exists
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    if (!analyserRef.current) {
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaElementSource(audioRef.current);
      source.connect(analyserRef.current);
      analyserRef.current.connect(audioContextRef.current.destination);
    }
    
    const analyser = analyserRef.current;
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw gradient background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, 'rgba(99, 102, 241, 0.1)');
      gradient.addColorStop(1, 'rgba(236, 72, 153, 0.1)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw waveform bars
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
        
        // Create gradient for each bar
        const barGradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
        barGradient.addColorStop(0, '#6366f1');
        barGradient.addColorStop(0.5, '#8b5cf6');
        barGradient.addColorStop(1, '#ec4899');
        
        ctx.fillStyle = barGradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        
        // Add glow effect
        ctx.shadowColor = '#ec4899';
        ctx.shadowBlur = 15;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        ctx.shadowBlur = 0;
        
        x += barWidth + 1;
      }

      // Draw progress overlay
      const progress = currentTime / duration;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(0, 0, canvas.width * progress, canvas.height);
    };

    draw();
  };

  const stopVisualization = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
      analyserRef.current = null;
    }
  };

  const handleLike = async () => {
    try {
      const response = await axios.post(`http://localhost:5000/api/music/tracks/${track.id}/like`);
      
      if (response.data.success) {
        const newLiked = !isLiked;
        setIsLiked(newLiked);
        setLikesCount(response.data.likes);
        
        // Save to localStorage
        const likedTracks = JSON.parse(localStorage.getItem('likedTracks') || '[]');
        if (newLiked && !likedTracks.includes(track.id)) {
          likedTracks.push(track.id);
        } else if (!newLiked) {
          const index = likedTracks.indexOf(track.id);
          if (index > -1) likedTracks.splice(index, 1);
        }
        localStorage.setItem('likedTracks', JSON.stringify(likedTracks));
      }
    } catch (error) {
      console.error('Error liking track:', error);
      // Fallback: update UI anyway
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);
    }
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !duration) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const progress = x / canvas.width;
    const newTime = progress * duration;
    
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!track) {
    return (
      <div className="flex items-center justify-center h-96 bg-gradient-to-br from-gray-900 to-black rounded-2xl">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 border-4 border-gray-700 border-t-indigo-500 rounded-full animate-spin"></div>
          <p className="text-gray-400">Select a track to visualize</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-8 shadow-2xl">
      {/* Track Header */}
      <div className="flex items-start gap-6 mb-8">
        <div className="relative">
          <img
            src={track.cover_image}
            alt={track.title}
            className="w-32 h-32 rounded-xl object-cover shadow-lg"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-xl"></div>
        </div>
        
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">{track.title}</h2>
              <p className="text-xl text-gray-300 mb-1">{track.artist}</p>
              <p className="text-gray-400">{track.album} • {track.genre}</p>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={handleLike}
                className={`p-3 rounded-full transition-all ${isLiked ? 'bg-pink-900/30 animate-pulse' : 'bg-gray-800 hover:bg-gray-700'}`}
              >
                <Heart 
                  className={`w-6 h-6 ${isLiked ? 'fill-pink-500 text-pink-500' : 'text-gray-400'}`} 
                />
              </button>
              
              <button className="p-3 bg-gray-800 hover:bg-gray-700 rounded-full transition">
                <Share2 className="w-6 h-6 text-gray-400" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-4">
            <span className="px-3 py-1 bg-indigo-900/30 text-indigo-300 rounded-full text-sm">
              {track.bpm} BPM
            </span>
            <span className="text-gray-400">
              {formatTime(track.duration)}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-400 text-sm">
                {(track.play_count / 1000000).toFixed(1)}M plays
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Waveform */}
      <div className="mb-6 relative group">
        <canvas
          ref={canvasRef}
          width={800}
          height={200}
          className="w-full h-48 rounded-xl bg-gray-800/50 cursor-pointer"
          onClick={handleSeek}
        />
        
        {/* Progress indicator */}
        <div className="absolute top-0 left-0 h-full w-1 bg-white/50 rounded-full"
             style={{ left: `${(currentTime / duration) * 100}%` }}>
          <div className="absolute -top-2 -left-2 w-5 h-5 bg-white rounded-full border-2 border-gray-900"></div>
        </div>
        
        {/* Time display on hover */}
        <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm opacity-0 group-hover:opacity-100 transition">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>

      {/* Player Controls */}
      <div className="space-y-4">
        {/* Progress Bar */}
        <div className="relative">
          <div className="w-full bg-gray-800 rounded-full h-1">
            <div 
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-1 rounded-full transition-all duration-300"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
          </div>
          
          <div className="flex justify-between text-sm text-gray-400 mt-2">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-gray-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => {
                const newVolume = parseFloat(e.target.value);
                setVolume(newVolume);
                if (audioRef.current) audioRef.current.volume = newVolume;
              }}
              className="w-24 accent-indigo-500"
            />
          </div>
          
          <div className="flex items-center gap-6">
            <button className="p-3 hover:bg-gray-800 rounded-full transition">
              <SkipBack className="w-6 h-6 text-white" />
            </button>
            
            <button
              onClick={() => onPlayPause(!isPlaying)}
              className="p-5 bg-gradient-to-r from-indigo-600 to-pink-600 rounded-full hover:scale-105 transition-all shadow-lg"
            >
              {isPlaying ? (
                <Pause className="w-8 h-8 text-white" />
              ) : (
                <Play className="w-8 h-8 text-white ml-1" />
              )}
            </button>
            
            <button className="p-3 hover:bg-gray-800 rounded-full transition">
              <SkipForward className="w-6 h-6 text-white" />
            </button>
          </div>
          
          <div className="flex items-center gap-2 text-gray-400">
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-pink-500 text-pink-500' : ''}`} />
            <span className="font-medium">{(likesCount / 1000000).toFixed(1)}M</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-800">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">
              {(track.play_count / 1000000).toFixed(1)}M
            </div>
            <div className="text-gray-400 text-sm">Total Plays</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-pink-500">
              {(likesCount / 1000000).toFixed(1)}M
            </div>
            <div className="text-gray-400 text-sm">Likes</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-500">
              {track.bpm}
            </div>
            <div className="text-gray-400 text-sm">BPM</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedWaveform;