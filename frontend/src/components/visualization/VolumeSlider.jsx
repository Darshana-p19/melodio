import React from 'react'
import { Volume2, VolumeX } from 'lucide-react'

/**
 * VolumeSlider Component
 * Provides volume control via slider and displays volume icon
 */
export const VolumeSlider = ({ volume, onVolumeChange }) => {
  const handleChange = (e) => {
    onVolumeChange(parseFloat(e.target.value))
  }

  return (
    <div className="flex items-center gap-3">
      {/* Volume Icon */}
      <div className="text-slate-400">
        {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </div>

      {/* Volume Slider */}
      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        onChange={handleChange}
        aria-label="Volume"
        className="h-2 w-32 cursor-pointer appearance-none rounded-full bg-slate-700 outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-all [&::-webkit-slider-thumb]:hover:bg-blue-400 [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-blue-500 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:transition-all [&::-moz-range-thumb]:hover:bg-blue-400"
      />

      {/* Volume Percentage */}
      <span className="w-10 text-right text-sm text-slate-400">
        {Math.round(volume * 100)}%
      </span>
    </div>
  )
}