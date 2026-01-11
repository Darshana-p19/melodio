import React from 'react'
import { usePlayer } from '../context/PlayerContext'

const AudioTest = () => {
  const { playTrack } = usePlayer()

  const testTracks = [
    {
      id: 1,
      title: 'Bell Sound',
      artist: 'Test',
      audio_url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3'
    },
    {
      id: 2,
      title: 'Button Sound',
      artist: 'Test',
      audio_url: 'https://www.soundjay.com/buttons/button-1.mp3'
    },
    {
      id: 3,
      title: 'Timer Sound',
      artist: 'Test',
      audio_url: 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3'
    }
  ]

  return (
    <div className="p-4 bg-light-dark rounded-lg">
      <h3 className="text-xl font-bold text-white mb-4">Audio Test</h3>
      <p className="text-light mb-4">These are guaranteed to work (CORS-enabled)</p>
      <div className="space-y-2">
        {testTracks.map(track => (
          <button
            key={track.id}
            onClick={() => playTrack(track)}
            className="w-full btn-secondary text-left flex justify-between items-center"
          >
            <span>{track.title}</span>
            <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">Play</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default AudioTest