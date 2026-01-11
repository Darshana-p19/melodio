import React, { useState, useEffect, useRef } from 'react';
import { Howl } from 'howler';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
  Repeat, Shuffle, Maximize2, ListMusic
} from 'lucide-react';

const AudioPlayer = ({ track, onNext, onPrevious, onEnd }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const soundRef = useRef(null);
  const progressIntervalRef = useRef(null);

  // Initialize audio
  useEffect(() => {
    if (!track?.audio_url) return;

    setLoading(true);
    setError(null);

    // Clean up previous sound
    if (soundRef.current) {
      soundRef.current.unload();
    }

    // Create new Howl instance
    soundRef.current = new Howl({
      src: [track.audio_url],
      html5: true, // Use HTML5 Audio for better streaming support
      volume: isMuted ? 0 : volume,
      onload: () => {
        setLoading(false);
        setDuration(soundRef.current.duration());
      },
      onloaderror: (id, error) => {
        setLoading(false);
        setError('Failed to load audio');
        console.error('Audio load error:', error);
      },
      onplay: () => {
        setIsPlaying(true);
        startProgressTracking();
      },
      onpause: () => {
        setIsPlaying(false);
        stopProgressTracking();
      },
      onstop: () => {
        setIsPlaying(false);
        stopProgressTracking();
        setCurrentTime(0);
      },
      onend: () => {
        setIsPlaying(false);
        stopProgressTracking();
        setCurrentTime(0);
        if (onEnd) onEnd();
      },
      onseek: () => {
        setCurrentTime(soundRef.current.seek());
      }
    });

    return () => {
      if (soundRef.current) {
        soundRef.current.unload();
      }
      stopProgressTracking();
    };
  }, [track?.audio_url]);

  // Handle volume changes
  useEffect(() => {
    if (soundRef.current) {
      soundRef.current.volume(isMuted ? 0 : volume);
    }
  }, [volume, isMuted]);

  const startProgressTracking = () => {
    stopProgressTracking();
    progressIntervalRef.current = setInterval(() => {
      if (soundRef.current && soundRef.current.playing()) {
        setCurrentTime(soundRef.current.seek());
      }
    }, 100);
  };

  const stopProgressTracking = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  const togglePlay = () => {
    if (!soundRef.current) return;

    if (isPlaying) {
      soundRef.current.pause();
    } else {
      soundRef.current.play();
    }
  };

  const handleSeek = (e) => {
    if (!soundRef.current || !duration) return;

    const progressBar = e.currentTarget;
    const clickPosition = e.nativeEvent.offsetX;
    const progressBarWidth = progressBar.clientWidth;
    const percentage = clickPosition / progressBarWidth;
    const newTime = percentage * duration;

    soundRef.current.seek(newTime);
    setCurrentTime(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleRepeat = () => {
    setRepeat(!repeat);
  };

  const toggleShuffle = () => {
    setShuffle(!shuffle);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!track) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 px-6 py-8 text-center">
        <p className="text-light">No track selected</p>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 px-6 py-4">
      {/* Error Display */}
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-500/10 border-b border-red-500 text-red-500 px-4 py-2 text-sm">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        {/* Track Info */}
        <div className="flex items-center space-x-4 w-1/4">
          <div className="relative w-14 h-14 bg-light-dark rounded-md overflow-hidden flex-shrink-0">
            {track.cover_image ? (
              <img 
                src={track.cover_image} 
                alt={track.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-primary flex items-center justify-center">
                <span className="text-2xl">♪</span>
              </div>
            )}
            
            {/* Loading Indicator */}
            {loading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          
          <div className="min-w-0">
            <h4 className="font-medium text-white truncate">{track.title}</h4>
            <p className="text-light text-sm truncate">
              {track.artist || track.author || 'Unknown'}
            </p>
            {track.album && (
              <p className="text-light text-xs truncate">{track.album}</p>
            )}
          </div>
        </div>

        {/* Player Controls */}
        <div className="flex flex-col items-center space-y-2 w-2/4">
          {/* Control Buttons */}
          <div className="flex items-center space-x-6">
            {/* Shuffle */}
            <button
              onClick={toggleShuffle}
              className={`transition ${shuffle ? 'text-primary' : 'text-light hover:text-white'}`}
              title="Shuffle"
            >
              <Shuffle className="w-5 h-5" />
            </button>
            
            {/* Previous */}
            <button
              onClick={onPrevious}
              className="text-light hover:text-white transition"
              title="Previous"
              disabled={!onPrevious}
            >
              <SkipBack className="w-5 h-5" />
            </button>
            
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="bg-white text-dark rounded-full p-3 hover:scale-105 transition disabled:opacity-50"
              disabled={loading}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-dark border-t-transparent rounded-full animate-spin"></div>
              ) : isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6" />
              )}
            </button>
            
            {/* Next */}
            <button
              onClick={onNext}
              className="text-light hover:text-white transition"
              title="Next"
              disabled={!onNext}
            >
              <SkipForward className="w-5 h-5" />
            </button>
            
            {/* Repeat */}
            <button
              onClick={toggleRepeat}
              className={`transition ${repeat ? 'text-primary' : 'text-light hover:text-white'}`}
              title={repeat ? 'Repeat On' : 'Repeat Off'}
            >
              <Repeat className="w-5 h-5" />
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="flex items-center space-x-4 w-full">
            <span className="text-xs text-light w-10 text-right">
              {formatTime(currentTime)}
            </span>
            
            <div className="flex-1 relative">
              {/* Progress Bar Background */}
              <div 
                className="relative h-1 bg-gray-700 rounded-full cursor-pointer"
                onClick={handleSeek}
              >
                {/* Progress Fill */}
                <div
                  className="absolute top-0 left-0 h-full bg-primary rounded-full"
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                />
                
                {/* Progress Thumb (visible on hover) */}
                <div
                  className="absolute top-1/2 w-3 h-3 bg-white rounded-full -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity shadow-lg"
                  style={{ left: `${(currentTime / (duration || 1)) * 100}%` }}
                />
              </div>
            </div>
            
            <span className="text-xs text-light w-10">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Volume Control & Extras */}
        <div className="flex items-center space-x-3 w-1/4 justify-end">
          {/* Queue Button */}
          <button
            className="text-light hover:text-white transition"
            title="Queue"
          >
            <ListMusic className="w-5 h-5" />
          </button>
          
          {/* Fullscreen */}
          <button
            className="text-light hover:text-white transition hidden lg:block"
            title="Fullscreen"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
          
          {/* Volume Control */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleMute}
              className="text-light hover:text-white transition"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : volume < 0.5 ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </button>
            
            <div className="w-24 hidden md:block">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-full h-1 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;