import React from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'

/**
 * PlayerControls Component
 * Provides basic playback controls: Play, Pause, and Restart buttons
 */
export const PlayerControls = ({
  isPlaying,
  onPlayPause,
  onRestart,
  disabled = false,
}) => {
  return (
    <div className="flex items-center justify-center gap-4">
      {/* Restart Button */}
      <button
        onClick={onRestart}
        disabled={disabled}
        className="rounded-full p-3 text-slate-400 transition-all duration-200 hover:bg-slate-800 hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Restart playback"
      >
        <RotateCcw size={24} />
      </button>

      {/* Play/Pause Button */}
      <button
        onClick={onPlayPause}
        disabled={disabled}
        className="rounded-full bg-gradient-to-br from-blue-500 to-blue-600 p-4 text-white transition-all duration-200 hover:from-blue-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" />}
      </button>

      {/* Spacer for symmetry */}
      <div className="w-12" />
    </div>
  )
}