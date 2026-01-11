import React from 'react'
import { Music } from 'lucide-react'

/**
 * TrackInfo Component
 * Displays track metadata and playback progress information
 */

// Helper function to format seconds to mm:ss
const formatTime = (seconds) => {
  if (!isFinite(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export const TrackInfo = ({
  trackName,
  currentTime,
  duration,
  onProgressChange,
}) => {
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0

  const handleProgressClick = (e) => {
    const progressBar = e.currentTarget
    const rect = progressBar.getBoundingClientRect()
    const newPercent = (e.clientX - rect.left) / rect.width
    const newTime = newPercent * duration
    onProgressChange(newTime)
  }

  return (
    <div className="w-full space-y-4">
      {/* Track Name */}
      <div className="flex items-center gap-3">
        <Music size={20} className="text-blue-400" />
        <div className="flex-1 truncate">
          <h2 className="truncate text-lg font-semibold text-white">
            {trackName || 'No track selected'}
          </h2>
          <p className="text-sm text-slate-400">
            {trackName ? 'Now Playing' : 'Select an audio file to begin'}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div
          onClick={handleProgressClick}
          className="group relative h-2 w-full cursor-pointer rounded-full bg-slate-700 overflow-hidden"
          role="slider"
          aria-label="Track progress"
          aria-valuemin={0}
          aria-valuemax={duration}
          aria-valuenow={currentTime}
        >
          {/* Progress fill */}
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-500 transition-all duration-100"
            style={{ width: `${progressPercent}%` }}
          />
          {/* Hover indicator */}
          <div
            className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-blue-400 opacity-0 shadow-lg transition-opacity duration-100 group-hover:opacity-100"
            style={{ left: `${progressPercent}%`, transform: 'translateX(-50%) translateY(-50%)' }}
          />
        </div>

        {/* Time Display */}
        <div className="flex justify-between px-1 text-xs text-slate-400">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  )
}