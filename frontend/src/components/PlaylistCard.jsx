import React from 'react'
import { Play, MoreVertical, Users, Lock, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext'

const PlaylistCard = ({ playlist, onMenuClick }) => {
  const { addToQueue } = usePlayer()
  
  const handlePlayAll = (e) => {
    e.stopPropagation()
    if (playlist.tracks && playlist.tracks.length > 0) {
      // Add all tracks to queue
      playlist.tracks.forEach(track => {
        if (track.track) {
          addToQueue(track.track, 'track')
        }
      })
    }
  }

  return (
    <Link to={`/playlist/${playlist.id}`} className="block">
      <div className="group bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/70 transition-all duration-300">
        {/* Playlist Cover */}
        <div className="relative mb-4">
          <div className="aspect-square w-full rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center">
            {playlist.cover_image ? (
              <img
                src={playlist.cover_image}
                alt={playlist.name}
                className="w-full h-full rounded-lg object-cover"
              />
            ) : (
              <div className="text-center p-4">
                <div className="text-4xl mb-2">🎵</div>
                <span className="text-white text-sm">{playlist.track_count || 0} tracks</span>
              </div>
            )}
            
            {/* Play Button Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
              <button
                onClick={handlePlayAll}
                className="w-12 h-12 bg-primary rounded-full flex items-center justify-center hover:scale-110 transition"
              >
                <Play className="w-6 h-6 text-white" fill="white" />
              </button>
            </div>
          </div>
        </div>

        {/* Playlist Info */}
        <div>
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white truncate mb-1">
                {playlist.name}
              </h3>
              <p className="text-gray-400 text-sm line-clamp-2 mb-2">
                {playlist.description || 'No description'}
              </p>
            </div>
            
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                onMenuClick?.(playlist, e)
              }}
              className="p-1 hover:bg-gray-700 rounded-full transition"
            >
              <MoreVertical className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Playlist Stats */}
          <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {playlist.owner_name || 'You'}
              </span>
              
              {!playlist.is_public && (
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Private
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {playlist.track_count || 0} tracks
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default PlaylistCard