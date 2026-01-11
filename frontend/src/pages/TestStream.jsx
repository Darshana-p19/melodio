// src/pages/TestStream.jsx
import React, { useState, useRef } from 'react';

const TestStream = () => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState('Ready');

  const testStream = (type, id) => {
    const url = `http://localhost:5000/api/${type}/stream/${id}`;
    setStatus(`Testing ${url}...`);
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = url;
      audioRef.current.crossOrigin = 'anonymous';
      
      audioRef.current.oncanplay = () => {
        setStatus(`✅ Audio can play: ${url}`);
      };
      
      audioRef.current.onerror = (e) => {
        setStatus(`❌ Error: ${audioRef.current.error?.message || 'Unknown error'}`);
      };
      
      audioRef.current.onplay = () => {
        setIsPlaying(true);
        setStatus(`🎵 Playing: ${url}`);
      };
      
      audioRef.current.onpause = () => {
        setIsPlaying(false);
        setStatus('⏸️ Paused');
      };
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setStatus('✅ Playback finished');
      };
      
      audioRef.current.play().catch(err => {
        setStatus(`❌ Play failed: ${err.message}`);
      });
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Streaming Test</h1>
      <p className="mb-4">Current status: <span className="font-mono">{status}</span></p>
      
      <div className="flex gap-4 mb-6">
        <button 
          onClick={() => testStream('music', 1)}
          className="px-4 py-2 bg-blue-500 text-white rounded"
        >
          Test Music Stream (ID: 1)
        </button>
        
        <button 
          onClick={() => testStream('podcast', 1)}
          className="px-4 py-2 bg-green-500 text-white rounded"
        >
          Test Podcast Stream (ID: 1)
        </button>
        
        <button 
          onClick={() => {
            if (audioRef.current) {
              if (isPlaying) {
                audioRef.current.pause();
              } else {
                audioRef.current.play();
              }
            }
          }}
          className="px-4 py-2 bg-purple-500 text-white rounded"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3, 4, 5, 6].map(id => (
          <div key={id} className="border p-4 rounded">
            <h3 className="font-bold">Track {id}</h3>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={() => testStream('music', id)}
                className="text-sm px-3 py-1 bg-blue-100 text-blue-800 rounded"
              >
                Test Music
              </button>
              <button 
                onClick={() => testStream('podcast', id)}
                className="text-sm px-3 py-1 bg-green-100 text-green-800 rounded"
              >
                Test Podcast
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <audio ref={audioRef} className="mt-6 w-full" controls />
      
      <div className="mt-6 p-4 bg-gray-100 rounded">
        <h3 className="font-bold mb-2">Debug Info:</h3>
        <pre className="text-sm">
          {JSON.stringify({
            currentSrc: audioRef.current?.src || 'none',
            readyState: audioRef.current?.readyState || 'none',
            error: audioRef.current?.error || 'none',
            duration: audioRef.current?.duration || 'none',
            currentTime: audioRef.current?.currentTime || 'none'
          }, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default TestStream;