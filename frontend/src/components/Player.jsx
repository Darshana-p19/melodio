// import React, { useEffect, useRef, useState } from 'react';
// import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Repeat, Shuffle } from 'lucide-react';
// import { usePlayer } from '../context/PlayerContext';

// const Player = () => {
//   const {
//     currentTrack,
//     currentEpisode,
//     isPlaying,
//     currentTime,
//     duration,
//     volume,
//     queue,
//     queueIndex,
//     playTrack,
//     playEpisode,
//     togglePlay,
//     seek,
//     nextTrack,
//     previousTrack,
//     setVolume,
//     repeatMode,
//     setRepeatMode,
//     shuffle,
//     setShuffle
//   } = usePlayer();

//   const audioRef = useRef(null);
//   const progressBarRef = useRef(null);
//   const [buffered, setBuffered] = useState(0);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // Initialize audio element
//   useEffect(() => {
//     if (!audioRef.current) {
//       audioRef.current = new Audio();

//       // Configure audio element for streaming
//       audioRef.current.preload = 'metadata';
//       audioRef.current.crossOrigin = 'anonymous';

//       // Set up event listeners
//       audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
//       audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
//       audioRef.current.addEventListener('ended', handleEnded);
//       audioRef.current.addEventListener('waiting', handleWaiting);
//       audioRef.current.addEventListener('playing', handlePlaying);
//       audioRef.current.addEventListener('error', handleError);
//       audioRef.current.addEventListener('progress', handleProgress);
//       audioRef.current.addEventListener('canplay', handleCanPlay);
//     }

//     return () => {
//       if (audioRef.current) {
//         audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
//         audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
//         audioRef.current.removeEventListener('ended', handleEnded);
//         audioRef.current.removeEventListener('waiting', handleWaiting);
//         audioRef.current.removeEventListener('playing', handlePlaying);
//         audioRef.current.removeEventListener('error', handleError);
//         audioRef.current.removeEventListener('progress', handleProgress);
//         audioRef.current.removeEventListener('canplay', handleCanPlay);
//       }
//     };
//   }, []);

//   // Update audio source when track/episode changes
//   useEffect(() => {
//     if (audioRef.current && (currentTrack || currentEpisode)) {
//       setIsLoading(true);
//       setError(null);

//       const audioUrl = currentTrack 
//         ? `http://localhost:5000/api/music/stream/${currentTrack.id}`
//         : `http://localhost:5000/api/podcast/stream/${currentEpisode.id}`;

//       // Set audio source with proper headers for streaming
//       audioRef.current.src = audioUrl;

//       // Set volume
//       audioRef.current.volume = volume;

//       // Load the audio
//       audioRef.current.load();
//     }
//   }, [currentTrack, currentEpisode]);

//   // Handle play/pause
//   useEffect(() => {
//     if (audioRef.current) {
//       if (isPlaying) {
//         const playPromise = audioRef.current.play();
//         if (playPromise !== undefined) {
//           playPromise.catch(error => {
//             console.error('Play error:', error);
//             setError('Failed to play audio');
//           });
//         }
//       } else {
//         audioRef.current.pause();
//       }
//     }
//   }, [isPlaying]);

//   // Handle volume changes
//   useEffect(() => {
//     if (audioRef.current) {
//       audioRef.current.volume = volume;
//     }
//   }, [volume]);

//   // Event handlers
//   const handleTimeUpdate = () => {
//     if (audioRef.current) {
//       // Update current time in context
//       seek(audioRef.current.currentTime);
//     }
//   };

//   const handleLoadedMetadata = () => {
//     if (audioRef.current) {
//       // Update duration in context
//       setDuration(audioRef.current.duration);
//       setIsLoading(false);
//     }
//   };

//   const handleEnded = () => {
//     // Handle track ending based on repeat mode
//     if (repeatMode === 'one') {
//       // Repeat current track
//       audioRef.current.currentTime = 0;
//       audioRef.current.play();
//     } else {
//       // Move to next track
//       nextTrack();
//     }
//   };

//   const handleWaiting = () => {
//     setIsLoading(true);
//   };

//   const handlePlaying = () => {
//     setIsLoading(false);
//   };

//   const handleError = (e) => {
//     console.error('Audio error:', e);
//     setError('Failed to load audio. Please try again.');
//     setIsLoading(false);
//   };

//   const handleProgress = () => {
//     if (audioRef.current && audioRef.current.buffered.length > 0) {
//       // Calculate buffered percentage
//       const bufferedEnd = audioRef.current.buffered.end(audioRef.current.buffered.length - 1);
//       const duration = audioRef.current.duration || 1;
//       setBuffered((bufferedEnd / duration) * 100);
//     }
//   };

//   const handleCanPlay = () => {
//     setIsLoading(false);
//     setError(null);
//   };

//   // Format time in MM:SS
//   const formatTime = (seconds) => {
//     if (!seconds || isNaN(seconds)) return '0:00';
//     const mins = Math.floor(seconds / 60);
//     const secs = Math.floor(seconds % 60);
//     return `${mins}:${secs.toString().padStart(2, '0')}`;
//   };

//   // Handle seek on progress bar click
//   const handleProgressClick = (e) => {
//     if (!audioRef.current || !progressBarRef.current) return;

//     const progressBar = progressBarRef.current;
//     const clickPosition = e.nativeEvent.offsetX;
//     const progressBarWidth = progressBar.clientWidth;
//     const percentage = clickPosition / progressBarWidth;
//     const newTime = percentage * (audioRef.current.duration || 0);

//     // Seek in audio element
//     audioRef.current.currentTime = newTime;
//     seek(newTime);
//   };

//   // Handle volume change
//   const handleVolumeChange = (e) => {
//     const newVolume = parseFloat(e.target.value);
//     setVolume(newVolume);
//   };

//   // Toggle mute
//   const toggleMute = () => {
//     setVolume(volume === 0 ? 0.7 : 0);
//   };

//   // Handle repeat mode
//   const cycleRepeatMode = () => {
//     const modes = ['off', 'all', 'one'];
//     const currentIndex = modes.indexOf(repeatMode);
//     const nextIndex = (currentIndex + 1) % modes.length;
//     setRepeatMode(modes[nextIndex]);
//   };

//   // Handle fullscreen (for future video support)
//   const toggleFullscreen = () => {
//     // Implement fullscreen logic if needed
//     console.log('Toggle fullscreen');
//   };

//   if (!currentTrack && !currentEpisode) {
//     return null;
//   }

//   const currentItem = currentTrack || currentEpisode;
//   const isTrack = !!currentTrack;

//   return (
//     <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 px-6 py-4">
//       {/* Error display */}
//       {error && (
//         <div className="absolute top-0 left-0 right-0 bg-red-500/10 border-b border-red-500 text-red-500 px-4 py-2 text-sm">
//           {error}
//         </div>
//       )}

//       <div className="flex items-center justify-between">
//         {/* Track/Episode Info */}
//         <div className="flex items-center space-x-4 w-1/4">
//           <div className="relative w-14 h-14 bg-light-dark rounded-md overflow-hidden flex-shrink-0">
//             {currentItem.cover_image ? (
//               <img 
//                 src={currentItem.cover_image} 
//                 alt={currentItem.title}
//                 className="w-full h-full object-cover"
//               />
//             ) : (
//               <div className="w-full h-full bg-primary flex items-center justify-center">
//                 <span className="text-2xl">{isTrack ? '♪' : '🎙️'}</span>
//               </div>
//             )}

//             {/* Loading indicator */}
//             {isLoading && (
//               <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
//                 <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
//               </div>
//             )}
//           </div>

//           <div className="min-w-0">
//             <h4 className="font-medium text-white truncate">{currentItem.title}</h4>
//             <p className="text-light text-sm truncate">
//               {isTrack ? currentItem.artist : currentItem.podcast?.title || 'Podcast'}
//             </p>
//             {isTrack && currentItem.album && (
//               <p className="text-light text-xs truncate">{currentItem.album}</p>
//             )}
//           </div>
//         </div>

//         {/* Player Controls */}
//         <div className="flex flex-col items-center space-y-2 w-2/4">
//           {/* Control Buttons */}
//           <div className="flex items-center space-x-6">
//             {/* Shuffle */}
//             <button
//               onClick={() => setShuffle(!shuffle)}
//               className={`transition ${shuffle ? 'text-primary' : 'text-light hover:text-white'}`}
//               title="Shuffle"
//             >
//               <Shuffle className="w-5 h-5" />
//             </button>

//             {/* Previous */}
//             <button
//               onClick={previousTrack}
//               className="text-light hover:text-white transition"
//               title="Previous"
//             >
//               <SkipBack className="w-5 h-5" />
//             </button>

//             {/* Play/Pause */}
//             <button
//               onClick={togglePlay}
//               className="bg-white text-dark rounded-full p-3 hover:scale-105 transition disabled:opacity-50"
//               disabled={isLoading}
//               title={isPlaying ? 'Pause' : 'Play'}
//             >
//               {isLoading ? (
//                 <div className="w-6 h-6 border-2 border-dark border-t-transparent rounded-full animate-spin"></div>
//               ) : isPlaying ? (
//                 <Pause className="w-6 h-6" />
//               ) : (
//                 <Play className="w-6 h-6" />
//               )}
//             </button>

//             {/* Next */}
//             <button
//               onClick={nextTrack}
//               className="text-light hover:text-white transition"
//               title="Next"
//             >
//               <SkipForward className="w-5 h-5" />
//             </button>

//             {/* Repeat */}
//             <button
//               onClick={cycleRepeatMode}
//               className={`transition ${repeatMode !== 'off' ? 'text-primary' : 'text-light hover:text-white'}`}
//               title={`Repeat: ${repeatMode}`}
//             >
//               <Repeat className="w-5 h-5" />
//               {repeatMode === 'one' && (
//                 <span className="absolute -top-1 -right-1 text-xs">1</span>
//               )}
//             </button>
//           </div>

//           {/* Progress Bar */}
//           <div className="flex items-center space-x-4 w-full">
//             <span className="text-xs text-light w-10 text-right">
//               {formatTime(currentTime)}
//             </span>

//             <div className="flex-1 relative">
//               {/* Buffered progress */}
//               <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-700 rounded-full -translate-y-1/2">
//                 <div
//                   className="h-full bg-gray-600 rounded-full"
//                   style={{ width: `${buffered}%` }}
//                 />
//               </div>

//               {/* Progress bar */}
//               <div
//                 ref={progressBarRef}
//                 className="relative h-1 bg-transparent rounded-full cursor-pointer"
//                 onClick={handleProgressClick}
//               >
//                 <div
//                   className="absolute top-0 left-0 h-full bg-primary rounded-full"
//                   style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
//                 />

//                 {/* Progress thumb (visible on hover) */}
//                 <div
//                   className="absolute top-1/2 w-3 h-3 bg-white rounded-full -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity"
//                   style={{ left: `${(currentTime / (duration || 1)) * 100}%` }}
//                 />
//               </div>
//             </div>

//             <span className="text-xs text-light w-10">
//               {formatTime(duration)}
//             </span>
//           </div>
//         </div>

//         {/* Volume Control & Extras */}
//         <div className="flex items-center space-x-3 w-1/4 justify-end">
//           {/* Queue info */}
//           {queue.length > 0 && (
//             <div className="text-xs text-light hidden lg:block">
//               {queueIndex + 1} / {queue.length}
//             </div>
//           )}

//           {/* Fullscreen (for future) */}
//           <button
//             onClick={toggleFullscreen}
//             className="text-light hover:text-white transition hidden lg:block"
//             title="Fullscreen"
//           >
//             <Maximize2 className="w-5 h-5" />
//           </button>

//           {/* Volume */}
//           <div className="flex items-center space-x-3">
//             <button
//               onClick={toggleMute}
//               className="text-light hover:text-white transition"
//               title={volume === 0 ? 'Unmute' : 'Mute'}
//             >
//               {volume === 0 ? (
//                 <VolumeX className="w-5 h-5" />
//               ) : volume < 0.5 ? (
//                 <Volume2 className="w-5 h-5" />
//               ) : (
//                 <Volume2 className="w-5 h-5" />
//               )}
//             </button>

//             <div className="w-24 hidden md:block">
//               <input
//                 type="range"
//                 min="0"
//                 max="1"
//                 step="0.01"
//                 value={volume}
//                 onChange={handleVolumeChange}
//                 className="w-full h-1 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
//               />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Hidden audio element for debugging */}
//       <div className="hidden">
//         <audio
//           ref={audioRef}
//           controls
//           crossOrigin="anonymous"
//         >
//           Your browser does not support the audio element.
//         </audio>
//       </div>
//     </div>
//   );
// };

// export default Player;

import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Repeat, Shuffle } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

const Player = () => {
  const {
    currentTrack,
    currentEpisode,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    queueIndex,
    playTrack,
    playEpisode,
    togglePlay,
    seek,
    nextTrack,
    previousTrack,
    setVolume,
    repeatMode,
    setRepeatMode,
    shuffle,
    setShuffle
  } = usePlayer();

  const audioRef = useRef(null);
  const progressBarRef = useRef(null);
  const [buffered, setBuffered] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();

      // Configure audio element for streaming
      audioRef.current.preload = 'metadata';
      audioRef.current.crossOrigin = 'anonymous';

      // Set up event listeners
      audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
      audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
      audioRef.current.addEventListener('ended', handleEnded);
      audioRef.current.addEventListener('waiting', handleWaiting);
      audioRef.current.addEventListener('playing', handlePlaying);
      audioRef.current.addEventListener('error', handleError);
      audioRef.current.addEventListener('progress', handleProgress);
      audioRef.current.addEventListener('canplay', handleCanPlay);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
        audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audioRef.current.removeEventListener('ended', handleEnded);
        audioRef.current.removeEventListener('waiting', handleWaiting);
        audioRef.current.removeEventListener('playing', handlePlaying);
        audioRef.current.removeEventListener('error', handleError);
        audioRef.current.removeEventListener('progress', handleProgress);
        audioRef.current.removeEventListener('canplay', handleCanPlay);
      }
    };
  }, []);

  // Update audio source when track/episode changes
  useEffect(() => {
    if (audioRef.current && (currentTrack || currentEpisode)) {
      setIsLoading(true);
      setError(null);

      const audioUrl = currentTrack 
        ? `http://localhost:5000/api/music/stream/${currentTrack.id}`
        : `http://localhost:5000/api/podcast/stream/${currentEpisode.id}`;

      // Set audio source with proper headers for streaming
      audioRef.current.src = audioUrl;

      // Set volume - FIX: Ensure volume is a valid number
      const validVolume = volume !== undefined && !isNaN(volume) && isFinite(volume) 
        ? Math.max(0, Math.min(1, volume)) 
        : 0.7;
      audioRef.current.volume = validVolume;

      // Load the audio
      audioRef.current.load();
    }
  }, [currentTrack, currentEpisode]);

  // Handle play/pause
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error('Play error:', error);
            setError('Failed to play audio');
          });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle volume changes
  useEffect(() => {
    if (audioRef.current) {
      // FIX: Validate volume before setting
      const validVolume = volume !== undefined && !isNaN(volume) && isFinite(volume) 
        ? Math.max(0, Math.min(1, volume)) 
        : 0.7;
      audioRef.current.volume = validVolume;
    }
  }, [volume]);

  // Event handlers
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      // Update current time in context
      seek(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      // Update duration in context
      // FIX: Check if duration exists
      if (audioRef.current.duration && !isNaN(audioRef.current.duration)) {
        // You'll need to pass setDuration from your context or define it here
        // For now, let's assume you have a way to set duration
        console.log('Duration loaded:', audioRef.current.duration);
      }
      setIsLoading(false);
    }
  };

  const handleEnded = () => {
    // Handle track ending based on repeat mode
    if (repeatMode === 'one') {
      // Repeat current track
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      // Move to next track
      nextTrack();
    }
  };

  const handleWaiting = () => {
    setIsLoading(true);
  };

  const handlePlaying = () => {
    setIsLoading(false);
  };

  const handleError = (e) => {
    console.error('Audio error:', e);
    setError('Failed to load audio. Please try again.');
    setIsLoading(false);
  };

  const handleProgress = () => {
    if (audioRef.current && audioRef.current.buffered.length > 0) {
      // Calculate buffered percentage
      const bufferedEnd = audioRef.current.buffered.end(audioRef.current.buffered.length - 1);
      const duration = audioRef.current.duration || 1;
      setBuffered((bufferedEnd / duration) * 100);
    }
  };

  const handleCanPlay = () => {
    setIsLoading(false);
    setError(null);
  };

  // Format time in MM:SS
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle seek on progress bar click
  const handleProgressClick = (e) => {
    if (!audioRef.current || !progressBarRef.current) return;

    const progressBar = progressBarRef.current;
    const clickPosition = e.nativeEvent.offsetX;
    const progressBarWidth = progressBar.clientWidth;
    const percentage = clickPosition / progressBarWidth;
    const newTime = percentage * (audioRef.current.duration || 0);

    // Seek in audio element
    audioRef.current.currentTime = newTime;
    seek(newTime);
  };

  // Handle volume change
  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    // FIX: Ensure volume is valid
    if (!isNaN(newVolume) && isFinite(newVolume)) {
      const validVolume = Math.max(0, Math.min(1, newVolume));
      setVolume(validVolume);
    }
  };

  // Toggle mute
  const toggleMute = () => {
    const currentVolume = volume !== undefined && !isNaN(volume) ? volume : 0.7;
    setVolume(currentVolume === 0 ? 0.7 : 0);
  };

  // Handle repeat mode
  const cycleRepeatMode = () => {
    const modes = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(repeatMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setRepeatMode(modes[nextIndex]);
  };

  // Handle fullscreen (for future video support)
  const toggleFullscreen = () => {
    // Implement fullscreen logic if needed
    console.log('Toggle fullscreen');
  };

  if (!currentTrack && !currentEpisode) {
    return null;
  }

  const currentItem = currentTrack || currentEpisode;
  const isTrack = !!currentTrack;

  // FIX: Ensure volume has a default value
  const currentVolume = volume !== undefined && !isNaN(volume) ? volume : 0.7;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 px-6 py-4">
      {/* Error display */}
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-500/10 border-b border-red-500 text-red-500 px-4 py-2 text-sm">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        {/* Track/Episode Info */}
        <div className="flex items-center space-x-4 w-1/4">
          <div className="relative w-14 h-14 bg-light-dark rounded-md overflow-hidden flex-shrink-0">
            {currentItem.cover_image ? (
              <img 
                src={currentItem.cover_image} 
                alt={currentItem.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-primary flex items-center justify-center">
                <span className="text-2xl">{isTrack ? '♪' : '🎙️'}</span>
              </div>
            )}

            {/* Loading indicator */}
            {isLoading && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h4 className="font-medium text-white truncate">{currentItem.title}</h4>
            <p className="text-light text-sm truncate">
              {isTrack ? currentItem.artist : currentItem.podcast?.title || 'Podcast'}
            </p>
            {isTrack && currentItem.album && (
              <p className="text-light text-xs truncate">{currentItem.album}</p>
            )}
          </div>
        </div>

        {/* Player Controls */}
        <div className="flex flex-col items-center space-y-2 w-2/4">
          {/* Control Buttons */}
          <div className="flex items-center space-x-6">
            {/* Shuffle */}
            <button
              onClick={() => setShuffle(!shuffle)}
              className={`transition ${shuffle ? 'text-primary' : 'text-light hover:text-white'}`}
              title="Shuffle"
            >
              <Shuffle className="w-5 h-5" />
            </button>

            {/* Previous */}
            <button
              onClick={previousTrack}
              className="text-light hover:text-white transition"
              title="Previous"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="bg-white text-dark rounded-full p-3 hover:scale-105 transition disabled:opacity-50"
              disabled={isLoading}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-dark border-t-transparent rounded-full animate-spin"></div>
              ) : isPlaying ? (
                <Pause className="w-6 h-6" />
              ) : (
                <Play className="w-6 h-6" />
              )}
            </button>

            {/* Next */}
            <button
              onClick={nextTrack}
              className="text-light hover:text-white transition"
              title="Next"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            {/* Repeat */}
            <button
              onClick={cycleRepeatMode}
              className={`transition ${repeatMode !== 'off' ? 'text-primary' : 'text-light hover:text-white'}`}
              title={`Repeat: ${repeatMode}`}
            >
              <Repeat className="w-5 h-5" />
              {repeatMode === 'one' && (
                <span className="absolute -top-1 -right-1 text-xs">1</span>
              )}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center space-x-4 w-full">
            <span className="text-xs text-light w-10 text-right">
              {formatTime(currentTime)}
            </span>

            <div className="flex-1 relative">
              {/* Buffered progress */}
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-700 rounded-full -translate-y-1/2">
                <div
                  className="h-full bg-gray-600 rounded-full"
                  style={{ width: `${buffered}%` }}
                />
              </div>

              {/* Progress bar */}
              <div
                ref={progressBarRef}
                className="relative h-1 bg-transparent rounded-full cursor-pointer"
                onClick={handleProgressClick}
              >
                <div
                  className="absolute top-0 left-0 h-full bg-primary rounded-full"
                  style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                />

                {/* Progress thumb (visible on hover) */}
                <div
                  className="absolute top-1/2 w-3 h-3 bg-white rounded-full -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity"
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
          {/* Queue info */}
          {queue.length > 0 && (
            <div className="text-xs text-light hidden lg:block">
              {queueIndex + 1} / {queue.length}
            </div>
          )}

          {/* Fullscreen (for future) */}
          <button
            onClick={toggleFullscreen}
            className="text-light hover:text-white transition hidden lg:block"
            title="Fullscreen"
          >
            <Maximize2 className="w-5 h-5" />
          </button>

          {/* Volume */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleMute}
              className="text-light hover:text-white transition"
              title={currentVolume === 0 ? 'Unmute' : 'Mute'}
            >
              {currentVolume === 0 ? (
                <VolumeX className="w-5 h-5" />
              ) : currentVolume < 0.5 ? (
                <Volume2 className="w-5 h-5" />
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
                value={currentVolume}
                onChange={handleVolumeChange}
                className="w-full h-1 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Hidden audio element for debugging */}
      <div className="hidden">
        <audio
          ref={audioRef}
          controls
          crossOrigin="anonymous"
        >
          Your browser does not support the audio element.
        </audio>
      </div>
    </div>
  );
};

export default Player;

// src/components/Player.jsx
// import React, { useEffect, useRef, useState } from 'react';
// import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, Repeat, Shuffle } from 'lucide-react';
// import { usePlayer } from '../context/PlayerContext';

// const Player = () => {
//   const {
//     currentTrack,
//     currentEpisode,
//     isPlaying,
//     currentTime,
//     duration,
//     volume,
//     queue,
//     queueIndex,
//     playTrack,
//     playEpisode,
//     togglePlay,
//     seek,
//     nextTrack,
//     previousTrack,
//     setVolume,
//     repeatMode,
//     setRepeatMode,
//     shuffle,
//     setShuffle
//   } = usePlayer();

//   const audioRef = useRef(null);
//   const progressBarRef = useRef(null);
//   const [buffered, setBuffered] = useState(0);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [canPlay, setCanPlay] = useState(false);
//   const [isAudioReady, setIsAudioReady] = useState(false);

//   // Initialize audio element
//   useEffect(() => {
//     if (!audioRef.current) {
//       audioRef.current = new Audio();

//       // Configure audio element for streaming
//       audioRef.current.preload = 'metadata';
//       audioRef.current.crossOrigin = 'anonymous';

//       // Set up event listeners
//       audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
//       audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
//       audioRef.current.addEventListener('ended', handleEnded);
//       audioRef.current.addEventListener('waiting', handleWaiting);
//       audioRef.current.addEventListener('playing', handlePlaying);
//       audioRef.current.addEventListener('error', handleError);
//       audioRef.current.addEventListener('progress', handleProgress);
//       audioRef.current.addEventListener('canplay', handleCanPlay);
//       audioRef.current.addEventListener('canplaythrough', handleCanPlayThrough);
//     }

//     return () => {
//       if (audioRef.current) {
//         audioRef.current.removeEventListener('timeupdate', handleTimeUpdate);
//         audioRef.current.removeEventListener('loadedmetadata', handleLoadedMetadata);
//         audioRef.current.removeEventListener('ended', handleEnded);
//         audioRef.current.removeEventListener('waiting', handleWaiting);
//         audioRef.current.removeEventListener('playing', handlePlaying);
//         audioRef.current.removeEventListener('error', handleError);
//         audioRef.current.removeEventListener('progress', handleProgress);
//         audioRef.current.removeEventListener('canplay', handleCanPlay);
//         audioRef.current.removeEventListener('canplaythrough', handleCanPlayThrough);
//       }
//     };
//   }, []);

//   // Clean up on unmount
//   useEffect(() => {
//     return () => {
//       if (audioRef.current) {
//         audioRef.current.pause();
//         audioRef.current.src = '';
//       }
//     };
//   }, []);

//   // Update audio source when track/episode changes
//   useEffect(() => {
//     if (audioRef.current && (currentTrack || currentEpisode)) {
//       setIsLoading(true);
//       setError(null);
//       setCanPlay(false);
//       setIsAudioReady(false);

//       // Stop current playback first
//       audioRef.current.pause();
//       audioRef.current.currentTime = 0;

//       const audioUrl = currentTrack
//         ? `http://localhost:5000/api/music/stream/${currentTrack.id}`
//         : `http://localhost:5000/api/podcast/stream/${currentEpisode.id}`;

//       // Set audio source with proper headers for streaming
//       audioRef.current.src = audioUrl;

//       // Set volume - FIX: Ensure volume is a valid number
//       const validVolume = volume !== undefined && !isNaN(volume) && isFinite(volume)
//         ? Math.max(0, Math.min(1, volume))
//         : 0.7;
//       audioRef.current.volume = validVolume;

//       // Load the audio
//       audioRef.current.load();
//     }
//   }, [currentTrack, currentEpisode]);

//   // Handle play/pause - FIXED: Wait for audio to be ready
//   useEffect(() => {
//     if (audioRef.current && isAudioReady) {
//       if (isPlaying) {
//         const playAudio = async () => {
//           try {
//             await audioRef.current.play();
//           } catch (err) {
//             console.error('Play error:', err);
//             if (err.name !== 'AbortError') {
//               setError('Failed to play audio. Please try again.');
//             }
//           }
//         };
//         playAudio();
//       } else {
//         audioRef.current.pause();
//       }
//     }
//   }, [isPlaying, isAudioReady]);

//   // Reset play state when track changes
//   useEffect(() => {
//     // Reset audio state when track changes
//     setIsAudioReady(false);
//     setCanPlay(false);
//   }, [currentTrack, currentEpisode]);

//   // Handle volume changes
//   useEffect(() => {
//     if (audioRef.current) {
//       // FIX: Validate volume before setting
//       const validVolume = volume !== undefined && !isNaN(volume) && isFinite(volume)
//         ? Math.max(0, Math.min(1, volume))
//         : 0.7;
//       audioRef.current.volume = validVolume;
//     }
//   }, [volume]);

//   // Event handlers
//   const handleTimeUpdate = () => {
//     if (audioRef.current) {
//       // Update current time in context
//       seek(audioRef.current.currentTime);
//     }
//   };

//   const handleLoadedMetadata = () => {
//     if (audioRef.current) {
//       // Update duration in context
//       console.log('Duration loaded:', audioRef.current.duration);
//       setIsLoading(false);
//     }
//   };

//   const handleCanPlay = () => {
//     setCanPlay(true);
//   };

//   const handleCanPlayThrough = () => {
//     setIsAudioReady(true);
//     setIsLoading(false);
//     setError(null);
//   };

//   const handleEnded = () => {
//     // Handle track ending based on repeat mode
//     if (repeatMode === 'one') {
//       // Repeat current track
//       audioRef.current.currentTime = 0;
//       audioRef.current.play();
//     } else {
//       // Move to next track
//       nextTrack();
//     }
//   };

//   const handleWaiting = () => {
//     setIsLoading(true);
//   };

//   const handlePlaying = () => {
//     setIsLoading(false);
//   };

//   const handleError = (e) => {
//     console.error('Audio error:', e);
//     setError('Failed to load audio. Please try again.');
//     setIsLoading(false);
//   };

//   const handleProgress = () => {
//     if (audioRef.current && audioRef.current.buffered.length > 0) {
//       // Calculate buffered percentage
//       const bufferedEnd = audioRef.current.buffered.end(audioRef.current.buffered.length - 1);
//       const duration = audioRef.current.duration || 1;
//       setBuffered((bufferedEnd / duration) * 100);
//     }
//   };

//   // Format time in MM:SS
//   const formatTime = (seconds) => {
//     if (!seconds || isNaN(seconds)) return '0:00';
//     const mins = Math.floor(seconds / 60);
//     const secs = Math.floor(seconds % 60);
//     return `${mins}:${secs.toString().padStart(2, '0')}`;
//   };

//   // Handle seek on progress bar click
//   const handleProgressClick = (e) => {
//     if (!audioRef.current || !progressBarRef.current || !canPlay) return;

//     const progressBar = progressBarRef.current;
//     const clickPosition = e.nativeEvent.offsetX;
//     const progressBarWidth = progressBar.clientWidth;
//     const percentage = clickPosition / progressBarWidth;
//     const newTime = percentage * (audioRef.current.duration || 0);

//     // Seek in audio element
//     audioRef.current.currentTime = newTime;
//     seek(newTime);
//   };

//   // Handle volume change
//   const handleVolumeChange = (e) => {
//     const newVolume = parseFloat(e.target.value);
//     // FIX: Ensure volume is valid
//     if (!isNaN(newVolume) && isFinite(newVolume)) {
//       const validVolume = Math.max(0, Math.min(1, newVolume));
//       setVolume(validVolume);
//     }
//   };

//   // Toggle mute
//   const toggleMute = () => {
//     const currentVolume = volume !== undefined && !isNaN(volume) ? volume : 0.7;
//     setVolume(currentVolume === 0 ? 0.7 : 0);
//   };

//   // Handle repeat mode
//   const cycleRepeatMode = () => {
//     const modes = ['off', 'all', 'one'];
//     const currentIndex = modes.indexOf(repeatMode);
//     const nextIndex = (currentIndex + 1) % modes.length;
//     setRepeatMode(modes[nextIndex]);
//   };

//   // Handle fullscreen (for future video support)
//   const toggleFullscreen = () => {
//     // Implement fullscreen logic if needed
//     console.log('Toggle fullscreen');
//   };

//   // Safe play/pause toggle
//   const handlePlayPause = () => {
//     if (!canPlay) {
//       setError('Audio is still loading. Please wait...');
//       return;
//     }
//     togglePlay();
//   };

//   if (!currentTrack && !currentEpisode) {
//     return null;
//   }

//   const currentItem = currentTrack || currentEpisode;
//   const isTrack = !!currentTrack;

//   // FIX: Ensure volume has a default value
//   // // const currentVolume = volume !== undefined && !isNaN(volume) ? volume : 0.7;

//   // // {
//   // //   resumableItems.length > 0 && (
//   // //     <div className="mt-4">
//   // //       <h4 className="text-sm font-medium text-gray-300 mb-2">Resume Playing</h4>
//   // //       <div className="space-y-2">
//   // //         {resumableItems.slice(0, 3).map(item => (
//   // //           <button
//   // //             key={item.id}
//   // //             onClick={() => handleResumePlayback(item)}
//   // //             className="w-full flex items-center gap-3 p-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg transition"
//   // //           >
//   // //             <div className="w-10 h-10 rounded bg-gray-700 overflow-hidden">
//   // //               {item.cover_image && (
//   // //                 <img src={item.cover_image} alt="" className="w-full h-full object-cover" />
//   // //               )}
//   // //             </div>
//   // //             <div className="flex-1 text-left">
//   // //               <div className="text-sm text-white truncate">{item.title}</div>
//   // //               <div className="text-xs text-gray-400">
//   // //                 Resume from {formatTime(item.last_position)}
//   // //               </div>
//   // //             </div>
//   // //           </button>
//   // //         ))}
//   // //       </div>
//   // //     </div>
//   // //   )
//   // }

//   return (
//     <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 px-6 py-4">
//       {/* Error display */}
//       {error && (
//         <div className="absolute top-0 left-0 right-0 bg-red-500/10 border-b border-red-500 text-red-500 px-4 py-2 text-sm">
//           {error}
//         </div>
//       )}

//       <div className="flex items-center justify-between">
//         {/* Track/Episode Info */}
//         <div className="flex items-center space-x-4 w-1/4">
//           <div className="relative w-14 h-14 bg-light-dark rounded-md overflow-hidden flex-shrink-0">
//             {currentItem.cover_image ? (
//               <img
//                 src={currentItem.cover_image}
//                 alt={currentItem.title}
//                 className="w-full h-full object-cover"
//               />
//             ) : (
//               <div className="w-full h-full bg-primary flex items-center justify-center">
//                 <span className="text-2xl">{isTrack ? '♪' : '🎙️'}</span>
//               </div>
//             )}

//             {/* Loading indicator */}
//             {isLoading && (
//               <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
//                 <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
//               </div>
//             )}
//           </div>

//           <div className="min-w-0">
//             <h4 className="font-medium text-white truncate">{currentItem.title}</h4>
//             <p className="text-light text-sm truncate">
//               {isTrack ? currentItem.artist : currentItem.podcast?.title || 'Podcast'}
//             </p>
//             {isTrack && currentItem.album && (
//               <p className="text-light text-xs truncate">{currentItem.album}</p>
//             )}
//           </div>
//         </div>

//         {/* Player Controls */}
//         <div className="flex flex-col items-center space-y-2 w-2/4">
//           {/* Control Buttons */}
//           <div className="flex items-center space-x-6">
//             {/* Shuffle */}
//             <button
//               onClick={() => setShuffle(!shuffle)}
//               className={`transition ${shuffle ? 'text-primary' : 'text-light hover:text-white'}`}
//               title="Shuffle"
//               disabled={isLoading}
//             >
//               <Shuffle className="w-5 h-5" />
//             </button>

//             {/* Previous */}
//             <button
//               onClick={previousTrack}
//               className="text-light hover:text-white transition disabled:opacity-50"
//               title="Previous"
//               disabled={isLoading}
//             >
//               <SkipBack className="w-5 h-5" />
//             </button>

//             {/* Play/Pause */}
//             <button
//               onClick={handlePlayPause}
//               className="bg-white text-dark rounded-full p-3 hover:scale-105 transition disabled:opacity-50"
//               disabled={isLoading || !canPlay}
//               title={isPlaying ? 'Pause' : 'Play'}
//             >
//               {isLoading ? (
//                 <div className="w-6 h-6 border-2 border-dark border-t-transparent rounded-full animate-spin"></div>
//               ) : isPlaying ? (
//                 <Pause className="w-6 h-6" />
//               ) : (
//                 <Play className="w-6 h-6" />
//               )}
//             </button>

//             {/* Next */}
//             <button
//               onClick={nextTrack}
//               className="text-light hover:text-white transition disabled:opacity-50"
//               title="Next"
//               disabled={isLoading}
//             >
//               <SkipForward className="w-5 h-5" />
//             </button>

//             {/* Repeat */}
//             <button
//               onClick={cycleRepeatMode}
//               className={`transition ${repeatMode !== 'off' ? 'text-primary' : 'text-light hover:text-white'} disabled:opacity-50`}
//               title={`Repeat: ${repeatMode}`}
//               disabled={isLoading}
//             >
//               <Repeat className="w-5 h-5" />
//               {repeatMode === 'one' && (
//                 <span className="absolute -top-1 -right-1 text-xs">1</span>
//               )}
//             </button>
//           </div>

//           {/* Progress Bar */}
//           <div className="flex items-center space-x-4 w-full">
//             <span className="text-xs text-light w-10 text-right">
//               {formatTime(currentTime)}
//             </span>

//             <div className="flex-1 relative">
//               {/* Buffered progress */}
//               <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-700 rounded-full -translate-y-1/2">
//                 <div
//                   className="h-full bg-gray-600 rounded-full"
//                   style={{ width: `${buffered}%` }}
//                 />
//               </div>

//               {/* Progress bar */}
//               <div
//                 ref={progressBarRef}
//                 className="relative h-1 bg-transparent rounded-full cursor-pointer"
//                 onClick={handleProgressClick}
//               >
//                 <div
//                   className="absolute top-0 left-0 h-full bg-primary rounded-full"
//                   style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
//                 />

//                 {/* Progress thumb (visible on hover) */}
//                 <div
//                   className="absolute top-1/2 w-3 h-3 bg-white rounded-full -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity"
//                   style={{ left: `${(currentTime / (duration || 1)) * 100}%` }}
//                 />
//               </div>
//             </div>

//             <span className="text-xs text-light w-10">
//               {formatTime(duration)}
//             </span>
//           </div>
//         </div>

//         {/* Volume Control & Extras */}
//         <div className="flex items-center space-x-3 w-1/4 justify-end">
//           {/* Queue info */}
//           {queue.length > 0 && (
//             <div className="text-xs text-light hidden lg:block">
//               {queueIndex + 1} / {queue.length}
//             </div>
//           )}

//           {/* Fullscreen (for future) */}
//           <button
//             onClick={toggleFullscreen}
//             className="text-light hover:text-white transition hidden lg:block disabled:opacity-50"
//             title="Fullscreen"
//             disabled={isLoading}
//           >
//             <Maximize2 className="w-5 h-5" />
//           </button>

//           {/* Volume */}
//           <div className="flex items-center space-x-3">
//             <button
//               onClick={toggleMute}
//               className="text-light hover:text-white transition disabled:opacity-50"
//               title={currentVolume === 0 ? 'Unmute' : 'Mute'}
//               disabled={isLoading}
//             >
//               {currentVolume === 0 ? (
//                 <VolumeX className="w-5 h-5" />
//               ) : currentVolume < 0.5 ? (
//                 <Volume2 className="w-5 h-5" />
//               ) : (
//                 <Volume2 className="w-5 h-5" />
//               )}
//             </button>

//             <div className="w-24 hidden md:block">
//               <input
//                 type="range"
//                 min="0"
//                 max="1"
//                 step="0.01"
//                 value={currentVolume}
//                 onChange={handleVolumeChange}
//                 className="w-full h-1 bg-gray-700 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white disabled:opacity-50"
//                 disabled={isLoading}
//               />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Hidden audio element for debugging */}
//       <div className="hidden">
//         <audio
//           ref={audioRef}
//           controls
//           crossOrigin="anonymous"
//         >
//           Your browser does not support the audio element.
//         </audio>
//       </div>
//     </div>
//   );
// };

// export default Player;