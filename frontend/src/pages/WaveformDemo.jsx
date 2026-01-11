import React from 'react'
import { SliderBackground } from "../components/visualization/SliderBackground";
import { MusicPlayer } from '../components/visualization/MusicPlayer'

/**
 * Demo Page - Music Player Showcase
 * Main page that demonstrates the full Music Player application
 */
export const WaveformDemo = () => {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Animated Shader Background */}
      <SliderBackground />

      {/* Content Layer */}
      <div className="relative z-10">
        <MusicPlayer />
      </div>
    </div>
  )
}

export default WaveformDemo