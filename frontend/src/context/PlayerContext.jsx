import React, { createContext, useState, useContext, useRef, useCallback, useEffect } from 'react';
import axios from 'axios';
import { API_CONFIG,buildUrl } from '../api/config';

const PlayerContext = createContext();

export const usePlayer = () => useContext(PlayerContext);

export const PlayerProvider = ({ children }) => {
  // Player state
  const [currentTrack, setCurrentTrack] = useState(null);
  const [currentEpisode, setCurrentEpisode] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [repeatMode, setRepeatMode] = useState('off');
  const [shuffle, setShuffle] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Data state for tracks and podcasts
  const [tracks, setTracks] = useState([]);
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataError, setDataError] = useState(null);
  
  // Recently played state
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [loadingRecent, setLoadingRecent] = useState(false);

  const audioRef = useRef(null);
  const progressUpdateInterval = useRef(null);
  const API_BASE = 'http://localhost:5000/api/recent/';

  // Initialize audio element
  const initAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'metadata';
      audioRef.current.crossOrigin = 'anonymous';

      audioRef.current.addEventListener('timeupdate', handleTimeUpdate);
      audioRef.current.addEventListener('loadedmetadata', handleLoadedMetadata);
      audioRef.current.addEventListener('ended', handleEnded);
      audioRef.current.addEventListener('error', handleAudioError);
      audioRef.current.addEventListener('canplay', handleCanPlay);
      audioRef.current.addEventListener('waiting', handleWaiting);
      audioRef.current.addEventListener('playing', handlePlaying);
    }
    return audioRef.current;
  }, []);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      setIsLoading(false);
    }
  };

  const handleEnded = () => {
    if (repeatMode === 'one') {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      nextTrack();
    }
  };

  const handleAudioError = (e) => {
    console.error('Audio error event:', e);
    setError('Audio playback failed. Trying fallback...');
    setIsLoading(false);
    setIsPlaying(false);
  };

  const handleCanPlay = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleWaiting = () => {
    setIsLoading(true);
  };

  const handlePlaying = () => {
    setIsLoading(false);
  };

  // PLAY TRACK FUNCTION
  const playTrack = useCallback(async (track) => {
    if (!track) return;

    const audio = initAudio();
    setIsLoading(true);
    setError(null);
    setCurrentTrack(track);
    setCurrentEpisode(null);

    try {
      const audioUrl = `http://localhost:5000/api/music/stream/${track.id || 1}`;
      console.log('🎵 Streaming from:', audioUrl);

      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      audio.src = audioUrl;
      audio.crossOrigin = 'anonymous';
      audio.volume = volume;
      audio.preload = 'auto';

      const loadPromise = new Promise((resolve, reject) => {
        const onLoaded = () => {
          cleanup();
          resolve();
        };

        const onError = (e) => {
          console.error('🎵 Audio load error:', e, audio.error);
          cleanup();
          reject(new Error(`Audio load failed: ${audio.error?.message || 'Unknown error'}`));
        };

        const timeout = setTimeout(() => {
          if (audio.readyState >= 3) {
            resolve();
          } else {
            reject(new Error('Audio load timeout'));
          }
          cleanup();
        }, 5000);

        const cleanup = () => {
          audio.removeEventListener('canplaythrough', onLoaded);
          audio.removeEventListener('error', onError);
          clearTimeout(timeout);
        };

        audio.addEventListener('canplaythrough', onLoaded, { once: true });
        audio.addEventListener('error', onError, { once: true });
      });

      await loadPromise;
      await audio.play();
      setIsPlaying(true);

    } catch (error) {
      console.error('❌ Play error:', error);
      
      // Fallback
      try {
        const fallbackUrl = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3';
        const fallbackAudio = new Audio(fallbackUrl);
        fallbackAudio.crossOrigin = 'anonymous';
        fallbackAudio.volume = volume;

        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = '';
          audioRef.current = fallbackAudio;
        }

        await fallbackAudio.play();
        setIsPlaying(true);
        setError(null);

      } catch (fallbackError) {
        console.error('❌ Fallback also failed:', fallbackError);
        setError(`Audio error: ${error.message}`);
        setIsPlaying(false);
        setIsLoading(false);
      }
    }
  }, [initAudio, volume]);

  // PLAY EPISODE FUNCTION - ADD THIS
  const playEpisode = useCallback(async (episode) => {
    if (!episode) return;

    const audio = initAudio();
    setIsLoading(true);
    setError(null);
    setCurrentEpisode(episode);
    setCurrentTrack(null);

    try {
      const audioUrl = `http://localhost:5000/api/podcast/stream/${episode.id || 1}`;
      console.log('🎙️ Streaming podcast from:', audioUrl);

      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      audio.src = audioUrl;
      audio.crossOrigin = 'anonymous';
      audio.volume = volume;
      audio.preload = 'auto';

      const loadPromise = new Promise((resolve, reject) => {
        const onLoaded = () => {
          cleanup();
          resolve();
        };

        const onError = (e) => {
          console.error('🎙️ Audio load error:', e, audio.error);
          cleanup();
          reject(new Error(`Audio load failed: ${audio.error?.message || 'Unknown error'}`));
        };

        const timeout = setTimeout(() => {
          if (audio.readyState >= 3) {
            resolve();
          } else {
            reject(new Error('Audio load timeout'));
          }
          cleanup();
        }, 5000);

        const cleanup = () => {
          audio.removeEventListener('canplaythrough', onLoaded);
          audio.removeEventListener('error', onError);
          clearTimeout(timeout);
        };

        audio.addEventListener('canplaythrough', onLoaded, { once: true });
        audio.addEventListener('error', onError, { once: true });
      });

      await loadPromise;
      await audio.play();
      setIsPlaying(true);

    } catch (error) {
      console.error('❌ Play episode error:', error);
      
      // Fallback
      try {
        const fallbackUrl = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3';
        const fallbackAudio = new Audio(fallbackUrl);
        fallbackAudio.crossOrigin = 'anonymous';
        fallbackAudio.volume = volume;

        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.src = '';
          audioRef.current = fallbackAudio;
        }

        await fallbackAudio.play();
        setIsPlaying(true);
        setError(null);

      } catch (fallbackError) {
        console.error('❌ Fallback also failed:', fallbackError);
        setError(`Audio error: ${error.message}`);
        setIsPlaying(false);
        setIsLoading(false);
      }
    }
  }, [initAudio, volume]);

  // Toggle play/pause
  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(error => {
          console.error('Play error:', error);
          setError('Failed to resume playback');
        });
    }
  }, [isPlaying]);

  // Seek to specific time
  const seek = useCallback((time) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  // Next track
  const nextTrack = useCallback(() => {
    if (queue.length > 0) {
      const nextIndex = (queueIndex + 1) % queue.length;
      setQueueIndex(nextIndex);

      const nextItem = queue[nextIndex];
      if (nextItem.type === 'track') {
        playTrack(nextItem);
      } else {
        playEpisode(nextItem);
      }
    } else if (currentTrack) {
      // Restart current track if no queue
      seek(0);
      audioRef.current.play();
    }
  }, [queue, queueIndex, currentTrack, playTrack, playEpisode, seek]);

  // Previous track
  const previousTrack = useCallback(() => {
    if (queue.length > 0) {
      const prevIndex = queueIndex === 0 ? queue.length - 1 : queueIndex - 1;
      setQueueIndex(prevIndex);

      const prevItem = queue[prevIndex];
      if (prevItem.type === 'track') {
        playTrack(prevItem);
      } else {
        playEpisode(prevItem);
      }
    } else if (audioRef.current && currentTime > 5) {
      seek(0);
      audioRef.current.play();
    } else {
      seek(0);
    }
  }, [queue, queueIndex, currentTime, playTrack, playEpisode, seek]);

  // Add to queue
  const addToQueue = useCallback((item, type = 'track') => {
    const queueItem = { ...item, type };
    setQueue(prevQueue => [...prevQueue, queueItem]);
  }, []);

  // Clear queue
  const clearQueue = useCallback(() => {
    setQueue([]);
    setQueueIndex(0);
  }, []);

  // Update volume
  const updateVolume = useCallback((newVolume) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  }, []);

  // Format time helper
  const formatTime = useCallback((seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Data fetching functions
  // const fetchTracks = async () => {
  //   try {
  //     setLoading(true);
  //     setDataError(null);
  //     const token = localStorage.getItem('token');
      
  //     const response = await axios.get(`${API_BASE}/music/direct/tracks`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`
  //       }
  //     });
      
  //     if (response.data?.success) {
  //       setTracks(response.data.tracks || []);
  //     } else {
  //       setDataError('Failed to load tracks');
  //       setTracks(getMockTracks());
  //     }
  //   } catch (error) {
  //     console.error('Error fetching tracks:', error);
  //     setDataError('Failed to load tracks. Please try again.');
  //     setTracks(getMockTracks());
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // In PlayerContext.jsx
const fetchTracks = async () => {
  try {
    setLoading(true);
    setDataError(null);
    
    // Use the working endpoint
    const response = await fetch('http://localhost:5000/api/music/direct/tracks', {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      setTracks(data.tracks || []);
    } else {
      setDataError('Failed to load tracks');
      setTracks(getMockTracks());
    }
  } catch (error) {
    console.error('Error fetching tracks:', error);
    setDataError('Failed to load tracks. Please try again.');
    setTracks(getMockTracks());
  } finally {
    setLoading(false);
  }
};

// old
  // const fetchPodcasts = async () => {
  //   try {
  //     setLoading(true);
  //     setDataError(null);
  //     const token = localStorage.getItem('token');
      
  //     const response = await axios.get(`http://localhost:5000/api/podcast/direct/`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`
  //       }
  //     });
      
  //     if (response.data?.success) {
  //       setPodcasts(response.data.podcasts || []);
  //     } else {
  //       setDataError('Failed to load podcasts');
  //       setPodcasts(getMockPodcasts());
  //     }
  //   } catch (error) {
  //     console.error('Error fetching podcasts:', error);
  //     setDataError('Failed to load podcasts. Please try again.');
  //     setPodcasts(getMockPodcasts());
  //   } finally {
  //     setLoading(false);
  //   }
  // };

const fetchPodcasts = async () => {
  try {
    setLoading(true);
    setDataError(null);
    
    // ✅ CORRECT: Use the helper function
    const url = buildUrl(API_CONFIG.ENDPOINTS.PODCAST_DIRECT());
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      setPodcasts(data.podcasts || []);
    } else {
      setDataError('Failed to load podcasts');
      setPodcasts(getMockPodcasts());
    }
  } catch (error) {
    console.error('Error fetching podcasts:', error);
    setDataError('Failed to load podcasts. Please try again.');
    setPodcasts(getMockPodcasts());
  } finally {
    setLoading(false);
  }
};

  const fetchRecentlyPlayed = async () => {
  try {
    setLoadingRecent(true);
    
    // TEMPORARY: Use mock data to avoid CORS errors
    const mockRecentlyPlayed = [
      {
        id: 1,
        track_id: 1,
        track: {
          id: 1,
          title: 'Blinding Lights',
          artist: 'The Weeknd',
          cover_image: 'https://upload.wikimedia.org/wikipedia/en/c/c1/The_Weeknd_-_Blinding_Lights.png',
          duration: 200,
          genre: 'Pop'
        },
        played_at: new Date().toISOString(),
        progress: 65,
        completed: false
      },
      {
        id: 2,
        track_id: 2,
        track: {
          id: 2,
          title: 'Save Your Tears',
          artist: 'The Weeknd',
          cover_image: 'https://upload.wikimedia.org/wikipedia/en/4/4b/The_Kid_Laroi_and_Justin_Bieber_-_Stay.png',
          duration: 215,
          genre: 'Pop'
        },
        played_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        progress: 120,
        completed: true
      },
      {
        id: 3,
        episode_id: 1,
        episode: {
          id: 1,
          title: 'The Daily News',
          podcast: {
            title: 'Morning Brief',
            cover_image: 'https://picsum.photos/200/200?podcast=1'
          }
        },
        played_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        progress: 300,
        completed: false
      }
    ];
    
    setRecentlyPlayed(mockRecentlyPlayed);
    
  } catch (error) {
    console.error('Error fetching recently played:', error);
    // Set empty array to avoid errors
    setRecentlyPlayed([]);
  } finally {
    setLoadingRecent(false);
  }
};

  // const fetchRecentlyPlayed = async () => {
  //   try {
  //     setLoadingRecent(true);
  //     const token = localStorage.getItem('token');
      
  //     const response = await axios.get(`${API_BASE}/recent`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`
  //       }
  //     });
      
  //     if (response.data?.success) {
  //       setRecentlyPlayed(response.data.recently_played || []);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching recently played:', error);
  //     setRecentlyPlayed([]);
  //   } finally {
  //     setLoadingRecent(false);
  //   }
  // };

//   const fetchRecentlyPlayed = async () => {
//   try {
//     setLoadingRecent(true);
//     const token = localStorage.getItem('token');
    
//     // TEMPORARY FIX: Don't call the problematic endpoint
//     // const response = await axios.get(`${API_BASE}/recent`, {
//     //   headers: {
//     //     'Authorization': `Bearer ${token}`
//     //   }
//     // });
    
//     // if (response.data?.success) {
//     //   setRecentlyPlayed(response.data.recently_played || []);
//     // }
    
//     // Use mock data instead until backend is fixed
//     const mockRecentlyPlayed = [
//       {
//         id: 1,
//         track_id: 1,
//         track: tracks.find(t => t.id === 1) || {
//           id: 1,
//           title: 'Blinding Lights',
//           artist: 'The Weeknd',
//           cover_image: 'https://picsum.photos/200/200?music=1'
//         },
//         played_at: new Date().toISOString(),
//         progress: 45,
//         completed: false
//       },
//       {
//         id: 2,
//         episode_id: 1,
//         episode: {
//           id: 1,
//           title: 'The Joe Rogan Experience',
//           podcast: {
//             title: 'Joe Rogan',
//             cover_image: 'https://picsum.photos/200/200?podcast=1'
//           }
//         },
//         played_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
//         progress: 120,
//         completed: false
//       }
//     ];
    
//     setRecentlyPlayed(mockRecentlyPlayed);
    
//   } catch (error) {
//     console.error('Error fetching recently played:', error);
//     setRecentlyPlayed([]);
//   } finally {
//     setLoadingRecent(false);
//   }
// };

  const clearRecentlyPlayed = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE}/recent/clear`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setRecentlyPlayed([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const resumePlayback = async (item, itemType = 'track') => {
    try {
      const recentEntry = recentlyPlayed.find(entry => 
        (itemType === 'track' ? entry.track_id : entry.episode_id) === item.id
      );

      if (recentEntry && recentEntry.progress > 0) {
        const resumeTime = recentEntry.progress;
        const shouldResume = window.confirm(
          `Resume playback from ${formatTime(resumeTime)}?`
        );
        
        if (shouldResume) {
          if (itemType === 'track') {
            setCurrentTrack(item);
            setCurrentEpisode(null);
          } else {
            setCurrentEpisode(item);
            setCurrentTrack(null);
          }
          
          setCurrentTime(resumeTime);
          setIsPlaying(true);
          
          if (audioRef.current) {
            audioRef.current.currentTime = resumeTime;
            await audioRef.current.play();
          }
          
          return true;
        }
      }
      
      if (itemType === 'track') {
        playTrack(item);
      } else {
        playEpisode(item);
      }
      
      return false;
      
    } catch (error) {
      console.error('Error resuming playback:', error);
      if (itemType === 'track') {
        playTrack(item);
      } else {
        playEpisode(item);
      }
    }
  };

  // Mock data
  const getMockTracks = () => [
    {
      id: 1,
      title: 'Blinding Lights',
      artist: 'The Weeknd',
      genre: 'Pop',
      duration: 200,
      play_count: 1500000,
      cover_image: 'https://picsum.photos/200/200?music=1',
      created_at: '2023-01-15'
    },
    // ... add more mock tracks as needed
  ];

  const getMockPodcasts = () => [
    {
      id: 1,
      title: 'The Joe Rogan Experience',
      author: 'Joe Rogan',
      category: 'Talk',
      total_episodes: 2000,
      cover_image: 'https://picsum.photos/200/200?podcast=1'
    },
    // ... add more mock podcasts as needed
  ];

  const trackProgress = useCallback(async (itemId, type = 'track', currentProgress, totalDuration, completed = false) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const endpoint = type === 'track' 
        ? `/recently-played/track/${itemId}/play`
        : `/recently-played/episode/${itemId}/play`;

      await axios.post(`${API_BASE}${endpoint}`, {
        progress: currentProgress,
        duration: totalDuration,
        completed
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error('Error tracking playback:', error);
    }
  }, []);

  // Load recently played items
  const loadRecentlyPlayed = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`${API_BASE}/recently-played/recent`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setRecentlyPlayed(response.data.items);
      }
    } catch (error) {
      console.error('Error loading recently played:', error);
    }
  }, []);

  // Load continue listening items
  const loadContinueListening = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await axios.get(`${API_BASE}/recently-played/continue`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        setContinueListening(response.data.items);
      }
    } catch (error) {
      console.error('Error loading continue listening:', error);
    }
  }, []);

  const seekTo = (position) => {
    setProgress(position);
  };

  // Effects
  // useEffect(() => {
  //   const token = localStorage.getItem('token');
  //   if (token) {
  //     fetchTracks();
  //     fetchPodcasts();
  //     fetchRecentlyPlayed();
  //   }
  // }, []);

  // Effects
useEffect(() => {
  const token = localStorage.getItem('token');
  if (token) {
    fetchTracks();
    fetchPodcasts();
    // Delay the recently played fetch to ensure tracks are loaded
    setTimeout(() => {
      fetchRecentlyPlayed();
    }, 1000);
  }
}, []);

  const value = {
    // Player state
    currentTrack,
    currentEpisode,
    isPlaying,
    currentTime,
    duration,
    volume,
    queue,
    queueIndex,
    isLoading,
    error,
    
    // Data state
    tracks,
    podcasts,
    loading,
    dataError,
    recentlyPlayed,
    loadingRecent,
    
    // Player actions
    playTrack,
    playEpisode,
    togglePlay,
    seek,
    nextTrack,
    previousTrack,
    setVolume: updateVolume,
    addToQueue,
    clearQueue,
    repeatMode,
    setRepeatMode,
    shuffle,
    setShuffle,
    formatTime,
    
    // Data fetching actions
    fetchTracks,
    fetchPodcasts,
    fetchRecentlyPlayed,
    clearRecentlyPlayed,
    resumePlayback,
    
    // Audio ref
    audioRef
  };

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};