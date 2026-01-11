// // import React, { useState, useEffect, useRef } from 'react';
// // import WaveSurfer from 'wavesurfer.js';
// // import axios from 'axios';

// // const MusicPlayer = ({ trackId }) => {
// //   const [track, setTrack] = useState(null);
// //   const [isPlaying, setIsPlaying] = useState(false);
// //   const [currentTime, setCurrentTime] = useState(0);
// //   const [duration, setDuration] = useState(0);
// //   const [volume, setVolume] = useState(1);
// //   const [isLoading, setIsLoading] = useState(true);
// //   const [error, setError] = useState(null);
  
// //   const waveformRef = useRef(null);
// //   const wavesurfer = useRef(null);
// //   const audioRef = useRef(null);
// //   const containerRef = useRef(null);
// //   const visualizerRef = useRef(null);
  
// //   const API_BASE_URL = 'http://localhost:5000/api';

// //   // Initialize WaveSurfer
// //   useEffect(() => {
// //     if (waveformRef.current && !wavesurfer.current) {
// //       wavesurfer.current = WaveSurfer.create({
// //         container: waveformRef.current,
// //         waveColor: '#4a90e2',
// //         progressColor: '#1e3a8a',
// //         cursorColor: '#ffffff',
// //         barWidth: 3,
// //         barRadius: 3,
// //         cursorWidth: 1,
// //         height: 100,
// //         barGap: 3,
// //         responsive: true,
// //         backend: 'WebAudio',
// //       });

// //       wavesurfer.current.on('ready', () => {
// //         setDuration(wavesurfer.current.getDuration());
// //         setIsLoading(false);
// //       });

// //       wavesurfer.current.on('audioprocess', () => {
// //         if (wavesurfer.current) {
// //           setCurrentTime(wavesurfer.current.getCurrentTime());
// //         }
// //       });

// //       wavesurfer.current.on('finish', () => {
// //         setIsPlaying(false);
// //       });
// //     }

// //     return () => {
// //       if (wavesurfer.current) {
// //         wavesurfer.current.destroy();
// //       }
// //     };
// //   }, []);

// //   // Fetch track data
// //   useEffect(() => {
// //     if (trackId) {
// //       fetchTrack();
// //     }
// //   }, [trackId]);

// //   const fetchTrack = async () => {
// //     try {
// //       setIsLoading(true);
// //       const response = await axios.get(`${API_BASE_URL}/music/tracks/${trackId}`);
// //       setTrack(response.data.track);
      
// //       // Load audio into WaveSurfer
// //       if (wavesurfer.current) {
// //         wavesurfer.current.load(response.data.track.audio_url);
// //       }
      
// //       // Create visualizer
// //       createVisualizer();
      
// //       // Record play in backend
// //       await recordPlay();
      
// //     } catch (err) {
// //       setError('Failed to load track');
// //       console.error('Error fetching track:', err);
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   const createVisualizer = () => {
// //     if (!visualizerRef.current) return;

// //     const canvas = visualizerRef.current;
// //     const ctx = canvas.getContext('2d');
    
// //     // Set canvas dimensions
// //     canvas.width = canvas.offsetWidth;
// //     canvas.height = canvas.offsetHeight;

// //     const audioContext = new (window.AudioContext || window.webkitAudioContext)();
// //     const analyser = audioContext.createAnalyser();
// //     const source = audioContext.createMediaElementSource(audioRef.current);

// //     source.connect(analyser);
// //     analyser.connect(audioContext.destination);

// //     analyser.fftSize = 256;
// //     const bufferLength = analyser.frequencyBinCount;
// //     const dataArray = new Uint8Array(bufferLength);

// //     const draw = () => {
// //       requestAnimationFrame(draw);
      
// //       analyser.getByteFrequencyData(dataArray);
      
// //       ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
// //       ctx.fillRect(0, 0, canvas.width, canvas.height);
      
// //       const barWidth = (canvas.width / bufferLength) * 2.5;
// //       let barHeight;
// //       let x = 0;
      
// //       for (let i = 0; i < bufferLength; i++) {
// //         barHeight = dataArray[i] * 1.5;
        
// //         // Create gradient
// //         const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
// //         gradient.addColorStop(0, '#4a90e2');
// //         gradient.addColorStop(0.5, '#1e3a8a');
// //         gradient.addColorStop(1, '#3b82f6');
        
// //         ctx.fillStyle = gradient;
// //         ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        
// //         x += barWidth + 1;
// //       }
// //     };

// //     draw();
// //   };

// //   const recordPlay = async () => {
// //     try {
// //       const token = localStorage.getItem('access_token');
// //       await axios.post(
// //         `${API_BASE_URL}/music/tracks/${trackId}/play`,
// //         { progress: 0, completed: false },
// //         {
// //           headers: {
// //             'Authorization': `Bearer ${token}`,
// //             'Content-Type': 'application/json'
// //           }
// //         }
// //       );
// //     } catch (err) {
// //       console.error('Error recording play:', err);
// //     }
// //   };

// //   const handlePlayPause = () => {
// //     if (wavesurfer.current) {
// //       if (isPlaying) {
// //         wavesurfer.current.pause();
// //       } else {
// //         wavesurfer.current.play();
// //       }
// //       setIsPlaying(!isPlaying);
// //     }
// //   };

// //   const handleSeek = (e) => {
// //     const rect = waveformRef.current.getBoundingClientRect();
// //     const clickPosition = (e.clientX - rect.left) / rect.width;
// //     if (wavesurfer.current) {
// //       wavesurfer.current.seekTo(clickPosition);
// //     }
// //   };

// //   const handleVolumeChange = (e) => {
// //     const newVolume = parseFloat(e.target.value);
// //     setVolume(newVolume);
// //     if (wavesurfer.current) {
// //       wavesurfer.current.setVolume(newVolume);
// //     }
// //   };

// //   const formatTime = (seconds) => {
// //     const mins = Math.floor(seconds / 60);
// //     const secs = Math.floor(seconds % 60);
// //     return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
// //   };

// //   if (isLoading) {
// //     return (
// //       <div className="flex items-center justify-center h-64">
// //         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
// //       </div>
// //     );
// //   }

// //   if (error) {
// //     return (
// //       <div className="text-center py-8">
// //         <div className="text-red-500">{error}</div>
// //         <button 
// //           onClick={fetchTrack}
// //           className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
// //         >
// //           Retry
// //         </button>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="bg-gray-900 text-white rounded-lg shadow-2xl p-6" ref={containerRef}>
// //       <div className="flex flex-col md:flex-row gap-6">
// //         {/* Album Art and Visualizer */}
// //         <div className="md:w-1/3">
// //           <div className="relative">
// //             <img 
// //               src={track?.cover_image || '/default-album.jpg'} 
// //               alt={track?.title}
// //               className="w-full rounded-lg shadow-lg"
// //             />
            
// //             {/* Visualizer Canvas */}
// //             <div className="mt-4">
// //               <canvas 
// //                 ref={visualizerRef}
// //                 className="w-full h-32 rounded-lg bg-gray-800"
// //               />
// //             </div>
// //           </div>
// //         </div>

// //         {/* Player Controls */}
// //         <div className="md:w-2/3">
// //           {/* Track Info */}
// //           <div className="mb-6">
// //             <h2 className="text-2xl font-bold">{track?.title}</h2>
// //             <p className="text-gray-300">{track?.artist}</p>
// //             <p className="text-gray-400">{track?.album} • {track?.genre}</p>
            
// //             <div className="flex items-center gap-4 mt-2">
// //               <span className="text-sm text-gray-400">
// //                 {formatTime(currentTime)} / {formatTime(duration)}
// //               </span>
// //               <div className="flex items-center gap-2">
// //                 <span className="text-sm text-gray-400">Plays: {track?.play_count}</span>
// //                 <span className="text-sm text-gray-400">Likes: {track?.likes}</span>
// //               </div>
// //             </div>
// //           </div>

// //           {/* Waveform */}
// //           <div 
// //             ref={waveformRef} 
// //             onClick={handleSeek}
// //             className="w-full mb-4 cursor-pointer"
// //           />

// //           {/* Controls */}
// //           <div className="flex items-center justify-between">
// //             <div className="flex items-center gap-4">
// //               <button
// //                 onClick={handlePlayPause}
// //                 className="p-3 bg-blue-500 rounded-full hover:bg-blue-600 transition"
// //               >
// //                 {isPlaying ? (
// //                   <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
// //                     <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
// //                   </svg>
// //                 ) : (
// //                   <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
// //                     <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
// //                   </svg>
// //                 )}
// //               </button>

// //               {/* Volume Control */}
// //               <div className="flex items-center gap-2">
// //                 <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
// //                   <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.983 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
// //                 </svg>
// //                 <input
// //                   type="range"
// //                   min="0"
// //                   max="1"
// //                   step="0.01"
// //                   value={volume}
// //                   onChange={handleVolumeChange}
// //                   className="w-24"
// //                 />
// //               </div>
// //             </div>

// //             {/* Time Display */}
// //             <div className="text-lg">
// //               {formatTime(currentTime)} / {formatTime(duration)}
// //             </div>
// //           </div>

// //           {/* Hidden Audio Element for Visualizer */}
// //           <audio
// //             ref={audioRef}
// //             src={track?.audio_url}
// //             crossOrigin="anonymous"
// //             className="hidden"
// //           />
// //         </div>
// //       </div>

// //       {/* Additional Track Info */}
// //       <div className="mt-6 pt-6 border-t border-gray-700">
// //         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
// //           <div>
// //             <h4 className="text-sm font-semibold text-gray-400">Duration</h4>
// //             <p>{Math.floor(track?.duration / 60)}:{String(track?.duration % 60).padStart(2, '0')}</p>
// //           </div>
// //           <div>
// //             <h4 className="text-sm font-semibold text-gray-400">Added</h4>
// //             <p>{new Date(track?.created_at).toLocaleDateString()}</p>
// //           </div>
// //           <div>
// //             <h4 className="text-sm font-semibold text-gray-400">Popularity</h4>
// //             <div className="flex items-center">
// //               <div className="w-full bg-gray-700 rounded-full h-2">
// //                 <div 
// //                   className="bg-blue-500 h-2 rounded-full" 
// //                   style={{ width: `${Math.min(track?.play_count / 100, 100)}%` }}
// //                 ></div>
// //               </div>
// //             </div>
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // export default MusicPlayer;

// import React, { useState, useEffect, useRef } from 'react';
// import WaveSurfer from 'wavesurfer.js';

// const MusicPlayer = ({ trackId }) => {
//   const [track, setTrack] = useState(null);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [currentTime, setCurrentTime] = useState(0);
//   const [duration, setDuration] = useState(0);
//   const [volume, setVolume] = useState(0.7);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState(null);
  
//   const waveformRef = useRef(null);
//   const wavesurfer = useRef(null);
//   const audioContextRef = useRef(null);
//   const analyserRef = useRef(null);
//   const animationRef = useRef(null);
  
//   const API_BASE_URL = 'http://localhost:5000/api';

//   // Initialize WaveSurfer
//   useEffect(() => {
//     if (waveformRef.current && !wavesurfer.current) {
//       wavesurfer.current = WaveSurfer.create({
//         container: waveformRef.current,
//         waveColor: '#4a90e2',
//         progressColor: '#1e3a8a',
//         cursorColor: '#ffffff',
//         barWidth: 3,
//         barRadius: 3,
//         cursorWidth: 1,
//         height: 100,
//         barGap: 3,
//         responsive: true,
//         backend: 'WebAudio',
//         hideScrollbar: true,
//         normalize: true,
//         splitChannels: false,
//       });

//       wavesurfer.current.on('ready', () => {
//         console.log('WaveSurfer ready');
//         setDuration(wavesurfer.current.getDuration());
//         setIsLoading(false);
//         createVisualizer();
//       });

//       wavesurfer.current.on('audioprocess', () => {
//         if (wavesurfer.current) {
//           setCurrentTime(wavesurfer.current.getCurrentTime());
//         }
//       });

//       wavesurfer.current.on('finish', () => {
//         console.log('Playback finished');
//         setIsPlaying(false);
//         stopVisualizer();
//       });

//       wavesurfer.current.on('error', (err) => {
//         console.error('WaveSurfer error:', err);
//         setError('Failed to load audio. Please try a different track.');
//         setIsLoading(false);
//       });
//     }

//     return () => {
//       stopVisualizer();
//       if (wavesurfer.current) {
//         wavesurfer.current.destroy();
//         wavesurfer.current = null;
//       }
//       if (audioContextRef.current) {
//         audioContextRef.current.close();
//         audioContextRef.current = null;
//       }
//     };
//   }, []);

//   // Fetch track data
//   useEffect(() => {
//     if (trackId) {
//       fetchTrack();
//     }
//   }, [trackId]);

//   const fetchTrack = async () => {
//     try {
//       setIsLoading(true);
//       setError(null);
      
//       // First, get track metadata
//       const metadataResponse = await fetch(`${API_BASE_URL}/music/tracks/${trackId}`);
//       if (!metadataResponse.ok) {
//         throw new Error('Failed to fetch track metadata');
//       }
      
//       const metadataData = await metadataResponse.json();
//       const trackData = metadataData.track || metadataData;
//       setTrack(trackData);
      
//       console.log('Track data:', trackData);
      
//       // Use the streaming URL instead of direct audio_url
//       const streamUrl = `${API_BASE_URL}/music/stream/${trackId}`;
      
//       // Load audio into WaveSurfer with proper headers
//       if (wavesurfer.current) {
//         console.log('Loading audio from:', streamUrl);
        
//         // Clear any existing audio
//         wavesurfer.current.empty();
        
//         // Load new audio with fetch credentials
//         wavesurfer.current.load(streamUrl);
//       }
      
//       // Record play in backend (optional)
//       await recordPlay();
      
//     } catch (err) {
//       console.error('Error fetching track:', err);
//       setError(`Failed to load track: ${err.message}`);
      
//       // Fallback to mock track for demo
//       setTrack({
//         id: trackId,
//         title: `Demo Track ${trackId}`,
//         artist: 'Demo Artist',
//         album: 'Demo Album',
//         genre: 'Demo',
//         duration: 200,
//         cover_image: `https://picsum.photos/300/300?track=${trackId}`,
//         play_count: 1000,
//         likes: 50,
//         created_at: new Date().toISOString(),
//       });
      
//       // Use fallback audio URL
//       const fallbackUrl = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3';
//       if (wavesurfer.current) {
//         wavesurfer.current.load(fallbackUrl);
//       }
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const createVisualizer = () => {
//     if (!wavesurfer.current) return;
    
//     try {
//       stopVisualizer();
      
//       // Get WebAudio context from WaveSurfer
//       const audioContext = wavesurfer.current.backend.ac;
//       const analyser = audioContext.createAnalyser();
      
//       // Connect WaveSurfer's source to analyser
//       const source = wavesurfer.current.backend.source;
//       source.connect(analyser);
//       analyser.connect(audioContext.destination);
      
//       analyser.fftSize = 256;
//       const bufferLength = analyser.frequencyBinCount;
//       const dataArray = new Uint8Array(bufferLength);
      
//       audioContextRef.current = audioContext;
//       analyserRef.current = analyser;
      
//       const canvas = document.createElement('canvas');
//       canvas.width = 800;
//       canvas.height = 200;
//       canvas.style.width = '100%';
//       canvas.style.height = '200px';
//       canvas.className = 'rounded-lg bg-gray-800';
      
//       // Find and replace visualizer container
//       const visualizerContainer = document.querySelector('.visualizer-container');
//       if (visualizerContainer) {
//         visualizerContainer.innerHTML = '';
//         visualizerContainer.appendChild(canvas);
        
//         const ctx = canvas.getContext('2d');
        
//         const draw = () => {
//           animationRef.current = requestAnimationFrame(draw);
          
//           if (!analyserRef.current || !isPlaying) return;
          
//           analyserRef.current.getByteFrequencyData(dataArray);
          
//           // Clear canvas
//           ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
//           ctx.fillRect(0, 0, canvas.width, canvas.height);
          
//           const barWidth = (canvas.width / bufferLength) * 2.5;
//           let barHeight;
//           let x = 0;
          
//           for (let i = 0; i < bufferLength; i++) {
//             barHeight = dataArray[i] * 1.5;
            
//             // Create gradient
//             const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
//             gradient.addColorStop(0, '#4a90e2');
//             gradient.addColorStop(0.5, '#1e3a8a');
//             gradient.addColorStop(1, '#3b82f6');
            
//             ctx.fillStyle = gradient;
//             ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
            
//             x += barWidth + 1;
//           }
//         };
        
//         draw();
//       }
//     } catch (err) {
//       console.error('Visualizer error:', err);
//     }
//   };

//   const stopVisualizer = () => {
//     if (animationRef.current) {
//       cancelAnimationFrame(animationRef.current);
//       animationRef.current = null;
//     }
//   };

//   const recordPlay = async () => {
//     try {
//       const token = localStorage.getItem('token');
//       if (!token) return;
      
//       await fetch(`${API_BASE_URL}/music/tracks/${trackId}/play`, {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({ progress: 0, completed: false })
//       });
//     } catch (err) {
//       console.error('Error recording play:', err);
//     }
//   };

//   const handlePlayPause = () => {
//     try {
//       if (wavesurfer.current) {
//         if (isPlaying) {
//           wavesurfer.current.pause();
//           stopVisualizer();
//         } else {
//           wavesurfer.current.play();
//           createVisualizer();
//         }
//         setIsPlaying(!isPlaying);
//       }
//     } catch (err) {
//       console.error('Error playing audio:', err);
//       setError('Error playing audio. Please try again.');
//     }
//   };

//   const handleSeek = (e) => {
//     if (!wavesurfer.current || !waveformRef.current) return;
    
//     try {
//       const rect = waveformRef.current.getBoundingClientRect();
//       const clickPosition = (e.clientX - rect.left) / rect.width;
//       wavesurfer.current.seekTo(clickPosition);
//     } catch (err) {
//       console.error('Seek error:', err);
//     }
//   };

//   const handleVolumeChange = (e) => {
//     const newVolume = parseFloat(e.target.value);
//     setVolume(newVolume);
//     if (wavesurfer.current) {
//       wavesurfer.current.setVolume(newVolume);
//     }
//   };

//   const handleSkipForward = () => {
//     if (wavesurfer.current) {
//       const current = wavesurfer.current.getCurrentTime();
//       wavesurfer.current.seekTo((current + 10) / duration);
//     }
//   };

//   const handleSkipBackward = () => {
//     if (wavesurfer.current) {
//       const current = wavesurfer.current.getCurrentTime();
//       wavesurfer.current.seekTo(Math.max(0, current - 10) / duration);
//     }
//   };

//   const formatTime = (seconds) => {
//     if (!seconds || isNaN(seconds)) return '0:00';
//     const mins = Math.floor(seconds / 60);
//     const secs = Math.floor(seconds % 60);
//     return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
//   };

//   if (isLoading) {
//     return (
//       <div className="flex flex-col items-center justify-center h-64 bg-gray-900 rounded-lg p-6">
//         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
//         <p className="text-gray-400">Loading track...</p>
//       </div>
//     );
//   }

//   if (error && !track) {
//     return (
//       <div className="text-center py-8 bg-gray-900 rounded-lg">
//         <div className="text-red-500 mb-4">{error}</div>
//         <button 
//           onClick={fetchTrack}
//           className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
//         >
//           Retry Loading
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-gray-900 text-white rounded-lg shadow-2xl p-6">
//       <div className="flex flex-col md:flex-row gap-6">
//         {/* Album Art and Visualizer */}
//         <div className="md:w-1/3">
//           <div className="relative">
//             <img 
//               src={track?.cover_image || `https://picsum.photos/300/300?track=${trackId}`} 
//               alt={track?.title}
//               className="w-full rounded-lg shadow-lg mb-4"
//               onError={(e) => {
//                 e.target.src = `https://picsum.photos/300/300?track=${trackId}`;
//               }}
//             />
            
//             {/* Visualizer Container */}
//             <div className="visualizer-container mt-4">
//               {/* Visualizer will be injected here */}
//             </div>
//           </div>
//         </div>

//         {/* Player Controls */}
//         <div className="md:w-2/3">
//           {/* Track Info */}
//           <div className="mb-6">
//             <h2 className="text-2xl font-bold mb-2">{track?.title || 'Unknown Track'}</h2>
//             <p className="text-gray-300 text-lg mb-1">{track?.artist || 'Unknown Artist'}</p>
//             <p className="text-gray-400 mb-4">
//               {track?.album || 'No album'} • {track?.genre || 'Unknown genre'}
//             </p>
            
//             <div className="flex items-center gap-4">
//               <span className="text-sm text-gray-400">
//                 {formatTime(currentTime)} / {formatTime(duration)}
//               </span>
//               <div className="flex items-center gap-4">
//                 <span className="text-sm text-gray-400">
//                   Plays: {track?.play_count?.toLocaleString() || '0'}
//                 </span>
//                 <span className="text-sm text-gray-400">
//                   Likes: {track?.likes?.toLocaleString() || '0'}
//                 </span>
//               </div>
//             </div>
//           </div>

//           {/* Error Display */}
//           {error && (
//             <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg">
//               <p className="text-red-300 text-sm">{error}</p>
//             </div>
//           )}

//           {/* Waveform */}
//           <div 
//             ref={waveformRef} 
//             onClick={handleSeek}
//             className="w-full mb-6 cursor-pointer"
//           />

//           {/* Controls */}
//           <div className="space-y-6">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center gap-4">
//                 {/* Skip Backward */}
//                 <button
//                   onClick={handleSkipBackward}
//                   className="p-2 text-gray-400 hover:text-white transition"
//                   title="Skip backward 10s"
//                 >
//                   <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
//                     <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
//                   </svg>
//                 </button>

//                 {/* Play/Pause */}
//                 <button
//                   onClick={handlePlayPause}
//                   className="p-4 bg-blue-500 rounded-full hover:bg-blue-600 transition"
//                   disabled={!wavesurfer.current}
//                 >
//                   {isPlaying ? (
//                     <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
//                       <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
//                     </svg>
//                   ) : (
//                     <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
//                       <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
//                     </svg>
//                   )}
//                 </button>

//                 {/* Skip Forward */}
//                 <button
//                   onClick={handleSkipForward}
//                   className="p-2 text-gray-400 hover:text-white transition"
//                   title="Skip forward 10s"
//                 >
//                   <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
//                     <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798l-5.445-3.63z" />
//                   </svg>
//                 </button>
//               </div>

//               {/* Volume Control */}
//               <div className="flex items-center gap-3">
//                 <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
//                   <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
//                 </svg>
//                 <input
//                   type="range"
//                   min="0"
//                   max="1"
//                   step="0.01"
//                   value={volume}
//                   onChange={handleVolumeChange}
//                   className="w-32 accent-blue-500"
//                 />
//                 <span className="text-sm text-gray-400 w-10">
//                   {Math.round(volume * 100)}%
//                 </span>
//               </div>
//             </div>

//             {/* Progress Bar (alternative to waveform) */}
//             <div className="flex items-center gap-3">
//               <span className="text-sm text-gray-400 w-12">{formatTime(currentTime)}</span>
//               <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
//                 <div 
//                   className="h-full bg-blue-500 rounded-full"
//                   style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
//                 />
//               </div>
//               <span className="text-sm text-gray-400 w-12">{formatTime(duration)}</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Additional Track Info */}
//       <div className="mt-8 pt-6 border-t border-gray-700">
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//           <div>
//             <h4 className="text-sm font-semibold text-gray-400 mb-1">Duration</h4>
//             <p className="text-lg">{formatTime(track?.duration)}</p>
//           </div>
//           <div>
//             <h4 className="text-sm font-semibold text-gray-400 mb-1">Added</h4>
//             <p className="text-lg">
//               {track?.created_at ? new Date(track.created_at).toLocaleDateString() : 'Unknown'}
//             </p>
//           </div>
//           <div>
//             <h4 className="text-sm font-semibold text-gray-400 mb-1">Popularity</h4>
//             <div className="flex items-center gap-3">
//               <div className="flex-1 bg-gray-700 rounded-full h-2">
//                 <div 
//                   className="bg-blue-500 h-2 rounded-full" 
//                   style={{ 
//                     width: `${Math.min(((track?.play_count || 0) / 1000) * 100, 100)}%` 
//                   }}
//                 />
//               </div>
//               <span className="text-sm text-gray-400">
//                 {Math.round(Math.min(((track?.play_count || 0) / 1000) * 100, 100))}%
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MusicPlayer;

import React, { useState, useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

const MusicPlayer = ({ trackId }) => {
  const [track, setTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const waveformRef = useRef(null);
  const wavesurfer = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationRef = useRef(null);
  
  const API_BASE_URL = 'http://localhost:5000/api';

  // Initialize WaveSurfer
  useEffect(() => {
    if (waveformRef.current && !wavesurfer.current) {
      wavesurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#4a90e2',
        progressColor: '#1e3a8a',
        cursorColor: '#ffffff',
        barWidth: 3,
        barRadius: 3,
        cursorWidth: 1,
        height: 100,
        barGap: 3,
        responsive: true,
        backend: 'WebAudio',
        hideScrollbar: true,
        normalize: true,
        splitChannels: false,
      });

      wavesurfer.current.on('ready', () => {
        console.log('WaveSurfer ready');
        setDuration(wavesurfer.current.getDuration());
        setIsLoading(false);
        createVisualizer();
      });

      wavesurfer.current.on('audioprocess', () => {
        if (wavesurfer.current) {
          setCurrentTime(wavesurfer.current.getCurrentTime());
        }
      });

      wavesurfer.current.on('finish', () => {
        console.log('Playback finished');
        setIsPlaying(false);
        stopVisualizer();
      });

      wavesurfer.current.on('error', (err) => {
        console.error('WaveSurfer error:', err);
        setError('Failed to load audio. Please try a different track.');
        setIsLoading(false);
      });
    }

    return () => {
      stopVisualizer();
      if (wavesurfer.current) {
        wavesurfer.current.destroy();
        wavesurfer.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  // Fetch track data
  useEffect(() => {
    if (trackId) {
      fetchTrack();
    }
  }, [trackId]);

  const fetchTrack = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // First, get track metadata
      const metadataResponse = await fetch(`${API_BASE_URL}/music/tracks/${trackId}`);
      if (!metadataResponse.ok) {
        throw new Error('Failed to fetch track metadata');
      }
      
      const metadataData = await metadataResponse.json();
      const trackData = metadataData.track || metadataData;
      setTrack(trackData);
      
      console.log('Track data:', trackData);
      
      // Use the streaming URL instead of direct audio_url
      const streamUrl = `${API_BASE_URL}/music/stream/${trackId}`;
      
      // Load audio into WaveSurfer with proper headers
      if (wavesurfer.current) {
        console.log('Loading audio from:', streamUrl);
        
        // Clear any existing audio
        wavesurfer.current.empty();
        
        // Load new audio with fetch credentials
        wavesurfer.current.load(streamUrl);
      }
      
      // Record play in backend (optional)
      await recordPlay();
      
    } catch (err) {
      console.error('Error fetching track:', err);
      setError(`Failed to load track: ${err.message}`);
      
      // Fallback to mock track for demo
      setTrack({
        id: trackId,
        title: `Demo Track ${trackId}`,
        artist: 'Demo Artist',
        album: 'Demo Album',
        genre: 'Demo',
        duration: 200,
        cover_image: `https://picsum.photos/300/300?track=${trackId}`,
        play_count: 1000,
        likes: 50,
        created_at: new Date().toISOString(),
      });
      
      // Use fallback audio URL
      const fallbackUrl = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3';
      if (wavesurfer.current) {
        wavesurfer.current.load(fallbackUrl);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const createVisualizer = () => {
    if (!wavesurfer.current) return;
    
    try {
      stopVisualizer();
      
      // Get WebAudio context from WaveSurfer
      const audioContext = wavesurfer.current.backend.ac;
      const analyser = audioContext.createAnalyser();
      
      // Connect WaveSurfer's source to analyser
      const source = wavesurfer.current.backend.source;
      source.connect(analyser);
      analyser.connect(audioContext.destination);
      
      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 200;
      canvas.style.width = '100%';
      canvas.style.height = '200px';
      canvas.className = 'rounded-lg bg-gray-800';
      
      // Find and replace visualizer container
      const visualizerContainer = document.querySelector('.visualizer-container');
      if (visualizerContainer) {
        visualizerContainer.innerHTML = '';
        visualizerContainer.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        
        const draw = () => {
          animationRef.current = requestAnimationFrame(draw);
          
          if (!analyserRef.current || !isPlaying) return;
          
          analyserRef.current.getByteFrequencyData(dataArray);
          
          // Clear canvas
          ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          
          const barWidth = (canvas.width / bufferLength) * 2.5;
          let barHeight;
          let x = 0;
          
          for (let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i] * 1.5;
            
            // Create gradient
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            gradient.addColorStop(0, '#4a90e2');
            gradient.addColorStop(0.5, '#1e3a8a');
            gradient.addColorStop(1, '#3b82f6');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
            
            x += barWidth + 1;
          }
        };
        
        draw();
      }
    } catch (err) {
      console.error('Visualizer error:', err);
    }
  };

  const stopVisualizer = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
  };

  const recordPlay = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      await fetch(`${API_BASE_URL}/music/tracks/${trackId}/play`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ progress: 0, completed: false })
      });
    } catch (err) {
      console.error('Error recording play:', err);
    }
  };

  const handlePlayPause = () => {
    try {
      if (wavesurfer.current) {
        if (isPlaying) {
          wavesurfer.current.pause();
          stopVisualizer();
        } else {
          wavesurfer.current.play();
          createVisualizer();
        }
        setIsPlaying(!isPlaying);
      }
    } catch (err) {
      console.error('Error playing audio:', err);
      setError('Error playing audio. Please try again.');
    }
  };

  const handleSeek = (e) => {
    if (!wavesurfer.current || !waveformRef.current) return;
    
    try {
      const rect = waveformRef.current.getBoundingClientRect();
      const clickPosition = (e.clientX - rect.left) / rect.width;
      wavesurfer.current.seekTo(clickPosition);
    } catch (err) {
      console.error('Seek error:', err);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (wavesurfer.current) {
      wavesurfer.current.setVolume(newVolume);
    }
  };

  const handleSkipForward = () => {
    if (wavesurfer.current) {
      const current = wavesurfer.current.getCurrentTime();
      wavesurfer.current.seekTo((current + 10) / duration);
    }
  };

  const handleSkipBackward = () => {
    if (wavesurfer.current) {
      const current = wavesurfer.current.getCurrentTime();
      wavesurfer.current.seekTo(Math.max(0, current - 10) / duration);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-gray-900 rounded-lg p-6">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-400">Loading track...</p>
      </div>
    );
  }

  if (error && !track) {
    return (
      <div className="text-center py-8 bg-gray-900 rounded-lg">
        <div className="text-red-500 mb-4">{error}</div>
        <button 
          onClick={fetchTrack}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
        >
          Retry Loading
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white rounded-lg shadow-2xl p-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Album Art and Visualizer */}
        <div className="md:w-1/3">
          <div className="relative">
            <img 
              src={track?.cover_image || `https://picsum.photos/300/300?track=${trackId}`} 
              alt={track?.title}
              className="w-full rounded-lg shadow-lg mb-4"
              onError={(e) => {
                e.target.src = `https://picsum.photos/300/300?track=${trackId}`;
              }}
            />
            
            {/* Visualizer Container */}
            <div className="visualizer-container mt-4">
              {/* Visualizer will be injected here */}
            </div>
          </div>
        </div>

        {/* Player Controls */}
        <div className="md:w-2/3">
          {/* Track Info */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold mb-2">{track?.title || 'Unknown Track'}</h2>
            <p className="text-gray-300 text-lg mb-1">{track?.artist || 'Unknown Artist'}</p>
            <p className="text-gray-400 mb-4">
              {track?.album || 'No album'} • {track?.genre || 'Unknown genre'}
            </p>
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">
                  Plays: {track?.play_count?.toLocaleString() || '0'}
                </span>
                <span className="text-sm text-gray-400">
                  Likes: {track?.likes?.toLocaleString() || '0'}
                </span>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg">
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          )}

          {/* Waveform */}
          <div 
            ref={waveformRef} 
            onClick={handleSeek}
            className="w-full mb-6 cursor-pointer"
          />

          {/* Controls */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {/* Skip Backward */}
                <button
                  onClick={handleSkipBackward}
                  className="p-2 text-gray-400 hover:text-white transition"
                  title="Skip backward 10s"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
                  </svg>
                </button>

                {/* Play/Pause */}
                <button
                  onClick={handlePlayPause}
                  className="p-4 bg-blue-500 rounded-full hover:bg-blue-600 transition"
                  disabled={!wavesurfer.current}
                >
                  {isPlaying ? (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>

                {/* Skip Forward */}
                <button
                  onClick={handleSkipForward}
                  className="p-2 text-gray-400 hover:text-white transition"
                  title="Skip forward 10s"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798l-5.445-3.63z" />
                  </svg>
                </button>
              </div>

              {/* Volume Control */}
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
                </svg>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-32 accent-blue-500"
                />
                <span className="text-sm text-gray-400 w-10">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </div>

            {/* Progress Bar (alternative to waveform) */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400 w-12">{formatTime(currentTime)}</span>
              <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${(currentTime / duration) * 100 || 0}%` }}
                />
              </div>
              <span className="text-sm text-gray-400 w-12">{formatTime(duration)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Track Info */}
      <div className="mt-8 pt-6 border-t border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-400 mb-1">Duration</h4>
            <p className="text-lg">{formatTime(track?.duration)}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-400 mb-1">Added</h4>
            <p className="text-lg">
              {track?.created_at ? new Date(track.created_at).toLocaleDateString() : 'Unknown'}
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-400 mb-1">Popularity</h4>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full" 
                  style={{ 
                    width: `${Math.min(((track?.play_count || 0) / 1000) * 100, 100)}%` 
                  }}
                />
              </div>
              <span className="text-sm text-gray-400">
                {Math.round(Math.min(((track?.play_count || 0) / 1000) * 100, 100))}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;

