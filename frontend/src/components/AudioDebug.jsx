import React, { useState, useRef } from 'react'

const AudioDebug = () => {
  const [logs, setLogs] = useState([])
  const audioRef = useRef(null)
  
  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
    console.log(message)
  }
  
  const testBackendAudio = async () => {
    addLog('🔍 Testing backend audio stream...')
    
    try {
      const url = 'http://localhost:5000/api/music/stream/1'
      addLog(`Testing URL: ${url}`)
      
      // First test with fetch
      const response = await fetch(url)
      addLog(`Fetch response: ${response.status} ${response.statusText}`)
      addLog(`Content-Type: ${response.headers.get('content-type')}`)
      addLog(`Content-Length: ${response.headers.get('content-length')} bytes`)
      
      // Now test with Audio element
      if (!audioRef.current) {
        audioRef.current = new Audio()
      }
      
      const audio = audioRef.current
      
      // Add event listeners
      audio.oncanplaythrough = () => addLog('✅ Audio: canplaythrough')
      audio.onloadeddata = () => addLog('✅ Audio: loadeddata')
      audio.onloadstart = () => addLog('✅ Audio: loadstart')
      audio.onprogress = () => addLog('✅ Audio: progress')
      audio.onerror = (e) => addLog(`❌ Audio error: ${e}, ${audio.error?.message}`)
      
      // Set source
      audio.src = url
      audio.crossOrigin = 'anonymous'
      
      // Wait for load
      await new Promise((resolve, reject) => {
        audio.oncanplaythrough = resolve
        audio.onerror = reject
        setTimeout(() => audio.readyState >= 3 ? resolve() : reject('timeout'), 3000)
      })
      
      addLog('✅ Audio loaded successfully')
      
      // Try to play
      await audio.play()
      addLog('✅ Audio playing!')
      
      // Stop after 2 seconds
      setTimeout(() => {
        audio.pause()
        addLog('✅ Audio stopped')
      }, 2000)
      
    } catch (error) {
      addLog(`❌ Test failed: ${error.message}`)
    }
  }
  
  const testDirectAudio = async () => {
    addLog('🔍 Testing direct audio URL...')
    
    try {
      const url = 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3'
      const audio = new Audio(url)
      audio.crossOrigin = 'anonymous'
      
      audio.oncanplaythrough = () => addLog('✅ Direct audio loaded')
      audio.onerror = (e) => addLog(`❌ Direct audio error: ${e}`)
      
      await audio.play()
      addLog('✅ Direct audio playing!')
      
      setTimeout(() => {
        audio.pause()
        addLog('✅ Direct audio stopped')
      }, 2000)
      
    } catch (error) {
      addLog(`❌ Direct audio failed: ${error.message}`)
    }
  }
  
  return (
    <div className="p-4 bg-light-dark rounded-lg">
      <h3 className="text-xl font-bold text-white mb-4">Audio Debug Console</h3>
      
      <div className="space-y-3 mb-4">
        <button
          onClick={testBackendAudio}
          className="btn-primary w-full"
        >
          Test Backend Audio Stream
        </button>
        
        <button
          onClick={testDirectAudio}
          className="btn-secondary w-full"
        >
          Test Direct Audio URL
        </button>
      </div>
      
      <div className="bg-black rounded p-3 h-64 overflow-y-auto">
        <h4 className="text-white mb-2">Logs:</h4>
        {logs.length === 0 ? (
          <p className="text-gray-500">No logs yet. Run a test above.</p>
        ) : (
          logs.map((log, index) => (
            <div 
              key={index} 
              className={`text-sm font-mono ${log.includes('✅') ? 'text-green-400' : log.includes('❌') ? 'text-red-400' : 'text-gray-300'} mb-1`}
            >
              {log}
            </div>
          ))
        )}
      </div>
      
      <div className="mt-4 text-sm text-light">
        <p>Backend URL: http://localhost:5000/api/music/stream/1</p>
        <p>Expected: Should play bell sound from SoundJay</p>
      </div>
    </div>
  )
}

export default AudioDebug