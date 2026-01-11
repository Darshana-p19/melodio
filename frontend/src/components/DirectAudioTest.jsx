import React, { useRef, useState } from 'react'

const DirectAudioTest = () => {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  
  const testUrls = [
    { name: 'Bell Sound', url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3' },
    { name: 'Button Sound', url: 'https://www.soundjay.com/buttons/button-1.mp3' },
    { name: 'Timer Sound', url: 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3' },
  ]

  const playDirect = async (url) => {
    if (!audioRef.current) {
      audioRef.current = new Audio()
      audioRef.current.crossOrigin = 'anonymous'
    }
    
    try {
      console.log('Testing direct URL:', url)
      
      // Test URL first
      const testResponse = await fetch(url, { method: 'HEAD' })
      console.log('URL status:', testResponse.status)
      console.log('Content-Type:', testResponse.headers.get('content-type'))
      
      // Play directly
      audioRef.current.src = url
      audioRef.current.volume = 0.5
      
      await audioRef.current.play()
      setIsPlaying(true)
      console.log('✅ Direct play successful')
      
    } catch (error) {
      console.error('❌ Direct play failed:', error)
    }
  }

  return (
    <div className="p-4 bg-light-dark rounded-lg">
      <h3 className="text-xl font-bold text-white mb-4">Direct Audio Test</h3>
      <p className="text-light mb-4">Test if audio URLs work directly (bypasses backend)</p>
      
      <div className="space-y-2">
        {testUrls.map((item, index) => (
          <button
            key={index}
            onClick={() => playDirect(item.url)}
            className="w-full btn-secondary text-left flex justify-between items-center"
          >
            <span>{item.name}</span>
            <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">Test</span>
          </button>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-dark rounded">
        <p className="text-sm text-light">
          Status: {isPlaying ? '✅ Playing' : '⏸️ Not playing'}
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Check browser console for detailed logs
        </p>
      </div>
    </div>
  )
}

export default DirectAudioTest