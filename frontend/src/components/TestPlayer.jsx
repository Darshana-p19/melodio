import React from 'react'
import { Play } from 'lucide-react'
import { usePlayer } from '../context/PlayerContext'

// Inline sample data instead of importing
const sampleTracks = [
  {
    id: 1,
    title: 'Blinding Lights',
    artist: 'The Weeknd',
    album: 'After Hours',
    duration: 200,
    cover_image: 'https://picsum.photos/300/300',
    audio_url: 'https://assets.coderrocketfuel.com/pomodoro-times-up.mp3' // Working audio
  },
  {
    id: 2,
    title: 'Stay',
    artist: 'The Kid LAROI, Justin Bieber',
    album: 'F*CK LOVE 3',
    duration: 141,
    cover_image: 'https://picsum.photos/300/301',
    audio_url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3'
  }
]

const sampleEpisodes = [
  {
    id: 1,
    title: 'The Future of AI',
    podcast: 'Tech Talks Daily',
    duration: 1800,
    cover_image: 'https://picsum.photos/300/303',
    audio_url: 'https://www.soundjay.com/buttons/button-1.mp3'
  }
]

const TestPlayer = () => {
  const { playTrack, playEpisode, addToQueue } = usePlayer()

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-4">Test Player</h2>
      <p className="text-light mb-4">Click play to test audio functionality</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Music Section */}
        <div className="bg-light-dark rounded-lg p-4">
          <h3 className="text-xl font-bold text-white mb-4">Music Tracks</h3>
          <div className="space-y-3">
            {sampleTracks.map(track => (
              <div key={track.id} className="flex items-center justify-between p-3 bg-dark/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <img 
                    src={track.cover_image} 
                    alt={track.title}
                    className="w-12 h-12 rounded"
                  />
                  <div>
                    <h4 className="font-medium text-white">{track.title}</h4>
                    <p className="text-sm text-light">{track.artist}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => playTrack(track)}
                    className="btn-primary py-1 px-3 text-sm"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Podcast Section */}
        <div className="bg-light-dark rounded-lg p-4">
          <h3 className="text-xl font-bold text-white mb-4">Podcast Episodes</h3>
          <div className="space-y-3">
            {sampleEpisodes.map(episode => (
              <div key={episode.id} className="flex items-center justify-between p-3 bg-dark/50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <img 
                    src={episode.cover_image} 
                    alt={episode.title}
                    className="w-12 h-12 rounded"
                  />
                  <div>
                    <h4 className="font-medium text-white">{episode.title}</h4>
                    <p className="text-sm text-light">{episode.podcast}</p>
                  </div>
                </div>
                <button
                  onClick={() => playEpisode(episode)}
                  className="btn-primary py-1 px-3 text-sm"
                >
                  <Play className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default TestPlayer