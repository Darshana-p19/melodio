import React, { useEffect, useRef } from 'react'

/**
 * Waveform Component
 *
 * Displays an animated SVG-based waveform visualization that responds to audio playback.
 * This is a vector-based approach using animated waves that scale with audio activity.
 *
 * Props:
 * - isPlaying: Whether audio is currently playing
 * - audioRef: Reference to HTMLAudioElement for analyzing playback
 * - barCount: Number of bars in the waveform (default: 40)
 * - height: Height of the waveform in pixels (default: 100)
 */

interface WaveformProps {
  isPlaying: boolean
  audioRef?: React.RefObject<HTMLAudioElement>
  barCount?: number
  height?: number
  className?: string
}

export const Waveform: React.FC<WaveformProps> = ({
  isPlaying,
  audioRef,
  barCount = 40,
  height = 100,
  className = '',
}) => {
  const [bars, setBars] = React.useState<number[]>(Array(barCount).fill(0.3))
  const animationFrameRef = useRef<number | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null)

  // Initialize Web Audio API on demand when playing
  const initializeAudioContext = React.useCallback(() => {
    if (!audioRef?.current || audioContextRef.current) return

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      
      // Create source from audio element
      const source = audioContext.createMediaElementSource(audioRef.current)

      // Connect chain: source → analyser → destination (for both visualization AND audio playback)
      source.connect(analyser)
      analyser.connect(audioContext.destination)

      // IMPORTANT: Ensure source also connects directly to destination for audio output
      try {
        source.connect(audioContext.destination)
      } catch (e) {
        // Already connected, ignore
      }

      audioContextRef.current = audioContext
      analyserRef.current = analyser
      sourceRef.current = source
    } catch (err) {
      console.warn('Failed to initialize Web Audio API:', err)
      // Continue without visualization if Web Audio API fails
    }
  }, [audioRef])

  // Initialize when playing starts (user gesture)
  useEffect(() => {
    if (isPlaying) {
      initializeAudioContext()
    }
  }, [isPlaying, initializeAudioContext])

  // Animate waveform bars only when playing
  useEffect(() => {
    // When not playing, reset bars to idle state (no decay animation)
    if (!isPlaying) {
      setBars((prevBars) => prevBars.map(() => 0.3))
      return
    }

    // Only animate when actually playing AND analyser is initialized
    if (!analyserRef.current) return

    const animate = () => {
      if (!analyserRef.current || !isPlaying) return

      try {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
        analyserRef.current.getByteFrequencyData(dataArray)

        // Only update if we have actual frequency data (not all zeros)
        const hasAudioData = dataArray.some((val) => val > 10)
        
        if (hasAudioData) {
          const newBars = Array(barCount)
            .fill(0)
            .map((_, i) => {
              const index = Math.floor((i / barCount) * dataArray.length)
              const value = dataArray[index] / 255
              return Math.min(1, value + 0.3)
            })
          setBars(newBars)
        }
      } catch (err) {
        console.warn('Error analyzing audio:', err)
      }
      
      animationFrameRef.current = requestAnimationFrame(animate)
    }

    animationFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isPlaying, barCount])

  const barWidth = 100 / barCount
  const centerY = height / 2

  return (
    <svg
      className={`w-full ${className}`}
      height={height}
      viewBox={`0 0 100 ${height}`}
      preserveAspectRatio="none"
    >
      {/* Animated bars */}
      {bars.map((bar, i) => {
        const barHeight = bar * (height / 2)
        const x = (i * barWidth) + barWidth / 4

        return (
          <g key={i}>
            {/* Top bar */}
            <rect
              x={x}
              y={centerY - barHeight}
              width={barWidth / 2}
              height={barHeight}
              fill="url(#waveGradient)"
              opacity={0.8}
              style={{
                transition: 'height 0.1s ease-out',
              }}
            />
            {/* Bottom bar (mirror) */}
            <rect
              x={x}
              y={centerY}
              width={barWidth / 2}
              height={barHeight}
              fill="url(#waveGradient)"
              opacity={0.8}
              style={{
                transition: 'height 0.1s ease-out',
              }}
            />
          </g>
        )
      })}

      {/* Gradient definitions */}
      <defs>
        <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="1" />
          <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#1e40af" stopOpacity="0.6" />
        </linearGradient>
      </defs>
    </svg>
  )
}
