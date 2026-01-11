import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext'
import MusicList from '../components/MusicList'
import PodcastList from '../components/PodcastList'
import CategoryFilter from '../components/CategoryFilter'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import { Music, Headphones, TrendingUp, Clock, Play, Users } from 'lucide-react'
import ResumeCard from '../components/ResumeCard'
import RecentlyPlayedSection from '../components/RecentlyPlayedSection'

const Home = () => {
  const {
    tracks = [],
    podcasts = [],
    loading,
    error,
    fetchTracks,
    fetchPodcasts,
    currentTrack,
    isPlaying,
    playTrack
  } = usePlayer()

  const [musicCategory, setMusicCategory] = useState('all')
  const [podcastCategory, setPodcastCategory] = useState('all')
  const [activeTab, setActiveTab] = useState('music') // 'music' or 'podcasts'

  // Refresh data on component mount
  useEffect(() => {
    if (tracks.length === 0) {
      fetchTracks()
    }
    if (podcasts.length === 0) {
      fetchPodcasts()
    }
  }, [fetchTracks, fetchPodcasts, tracks.length, podcasts.length])

  // Get trending tracks
  const trendingTracks = [...tracks]
    .sort((a, b) => (b.play_count || 0) - (a.play_count || 0))
    .slice(0, 6)

  // Get recently added tracks
  const recentTracks = [...tracks]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 6)

  // Get popular podcasts
  const popularPodcasts = [...podcasts]
    .sort((a, b) => (b.total_episodes || 0) - (a.total_episodes || 0))
    .slice(0, 3)

  const handleRetry = () => {
    fetchTracks()
    fetchPodcasts()
  }

  if (loading && tracks.length === 0 && podcasts.length === 0) {
    return (
      <div className="min-h-screen bg-dark pt-20 px-6">
        <LoadingSpinner
          size="large"
          text="Loading your music library..."
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark pt-20 px-4 md:px-6">
      {/* Hero Section */}
      <div className="mb-8 md:mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 md:mb-4">
          Welcome to <span className="text-primary">Melodio</span>
        </h1>
        <p className="text-light text-lg md:text-xl">
          Stream your favorite music and podcasts anytime, anywhere.
          {currentTrack && (
            <span className="text-primary ml-2">
              • Now Playing: {currentTrack.title}
              {isPlaying ? ' ▶️' : ' ⏸️'}
            </span>
          )}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12">
        <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/20 rounded-xl p-4 md:p-6 border border-blue-800/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-xs md:text-sm">Total Tracks</p>
              <h3 className="text-xl md:text-2xl font-bold text-white">{tracks.length}</h3>
            </div>
            <Music className="w-6 h-6 md:w-8 md:h-8 text-blue-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-900/30 to-purple-800/20 rounded-xl p-4 md:p-6 border border-purple-800/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-xs md:text-sm">Total Podcasts</p>
              <h3 className="text-xl md:text-2xl font-bold text-white">{podcasts.length}</h3>
            </div>
            <Headphones className="w-6 h-6 md:w-8 md:h-8 text-purple-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-900/30 to-green-800/20 rounded-xl p-4 md:p-6 border border-green-800/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-xs md:text-sm">Trending Now</p>
              <h3 className="text-xl md:text-2xl font-bold text-white truncate">
                {trendingTracks[0]?.title || 'No data'}
              </h3>
            </div>
            <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-green-400" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-900/30 to-orange-800/20 rounded-xl p-4 md:p-6 border border-orange-800/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-xs md:text-sm">Recently Added</p>
              <h3 className="text-xl md:text-2xl font-bold text-white">
                {recentTracks.length} tracks
              </h3>
            </div>
            <Clock className="w-6 h-6 md:w-8 md:h-8 text-orange-400" />
          </div>
        </div>
      </div>

      <section className="mb-8">
        <ResumeCard />
      </section>

      <div>
        <RecentlyPlayedSection />
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 md:mb-8">
          <ErrorMessage
            message={error}
            onRetry={handleRetry}
          />
        </div>
      )}

      {/* Content Tabs */}
      <div className="mb-6">
        <div className="flex border-b border-gray-800">
          <button
            onClick={() => setActiveTab('music')}
            className={`flex-1 md:flex-none px-4 py-3 text-center md:text-left ${activeTab === 'music'
              ? 'border-b-2 border-primary text-primary font-medium'
              : 'text-gray-400 hover:text-white'
              }`}
          >
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Music className="w-5 h-5" />
              <span>Music ({tracks.length})</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('podcasts')}
            className={`flex-1 md:flex-none px-4 py-3 text-center md:text-left ${activeTab === 'podcasts'
              ? 'border-b-2 border-primary text-primary font-medium'
              : 'text-gray-400 hover:text-white'
              }`}
          >
            <div className="flex items-center justify-center md:justify-start gap-2">
              <Headphones className="w-5 h-5" />
              <span>Podcasts ({podcasts.length})</span>
            </div>
          </button>
        </div>
      </div>

      {/* Featured Tracks Section (When Music Tab Active) */}
      {activeTab === 'music' && (
        <div className="space-y-8">
          {/* Category Filter */}
          <CategoryFilter
            activeCategory={musicCategory}
            onCategoryChange={setMusicCategory}
            type="music"
          />

          {/* Trending Tracks */}
          {trendingTracks.length > 0 && musicCategory === 'all' && (
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-6 h-6" />
                Trending Now
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trendingTracks.map((track, index) => (
                  <div
                    key={track.id}
                    className={`group bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/70 transition-all duration-300 cursor-pointer ${currentTrack?.id === track.id && isPlaying ? 'ring-2 ring-primary' : ''
                      }`}
                    onClick={() => playTrack(track)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-12 h-12 bg-gray-800 rounded-lg flex items-center justify-center text-xl font-bold">
                          {index + 1}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate">{track.title}</h3>
                        <p className="text-gray-400 text-sm truncate">{track.artist}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300">
                            {track.genre || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {(track.play_count || 0).toLocaleString()} plays
                          </span>
                        </div>
                      </div>
                      <Play className="w-5 h-5 text-gray-400 group-hover:text-primary transition" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* All Music */}
          <section className="mb-12">
            <MusicList
              tracks={musicCategory === 'all' ? tracks : tracks.filter(t => t.genre === musicCategory)}
              category={musicCategory === 'all' ? null : musicCategory}
            />
          </section>
        </div>
      )}

      {/* Podcasts Section (When Podcasts Tab Active) */}
      {activeTab === 'podcasts' && (
        <div className="space-y-8">
          {/* Category Filter */}
          <CategoryFilter
            activeCategory={podcastCategory}
            onCategoryChange={setPodcastCategory}
            type="podcast"
          />

          {/* Popular Podcasts */}
          {popularPodcasts.length > 0 && podcastCategory === 'all' && (
            <section className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Users className="w-6 h-6" />
                Popular Podcasts
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {popularPodcasts.map((podcast) => (
                  <div
                    key={podcast.id}
                    className="bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/70 transition-all duration-300"
                  >
                    <div className="mb-3">
                      <img
                        src={podcast.cover_image || 'https://picsum.photos/300/300?podcast'}
                        alt={podcast.title}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    </div>
                    <h3 className="font-semibold text-white truncate mb-1">{podcast.title}</h3>
                    <p className="text-gray-400 text-sm truncate mb-2">{podcast.author}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{podcast.total_episodes || 0} episodes</span>
                      <span>{podcast.category || 'Uncategorized'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* All Podcasts */}
          <section className="mb-12">
            <PodcastList
              podcasts={podcastCategory === 'all' ? podcasts : podcasts.filter(p => p.category === podcastCategory)}
              category={podcastCategory === 'all' ? null : podcastCategory}
            />
          </section>
        </div>
      )}

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mt-8 md:mt-12">
        <div className="bg-light-dark rounded-lg p-4 md:p-6">
          <h2 className="text-xl md:text-2xl font-bold mb-2 md:mb-4 text-white">🎵 Unlimited Music</h2>
          <p className="text-light text-sm md:text-base">
            Access millions of songs from artists around the world. Create playlists and discover new music daily.
          </p>
        </div>

        <div className="bg-light-dark rounded-lg p-4 md:p-6">
          <h2 className="text-xl md:text-2xl font-bold mb-2 md:mb-4 text-white">🎙️ Podcasts</h2>
          <p className="text-light text-sm md:text-base">
            Listen to your favorite podcasts on any device. From news to entertainment, we have it all.
          </p>
        </div>

        <div className="bg-light-dark rounded-lg p-4 md:p-6">
          <h2 className="text-xl md:text-2xl font-bold mb-2 md:mb-4 text-white">📱 Anywhere</h2>
          <p className="text-light text-sm md:text-base">
            Stream on your phone, tablet, or computer. Your music follows you everywhere.
          </p>
        </div>
      </div>

      {/* Waveform Demo Link */}
      {/* <div className="mt-8 md:mt-12 text-center">
        <Link
          to="/waveform-demo"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-teal-500 text-white rounded-full hover:opacity-90 transition"
        >
          <Play className="w-5 h-5" />
          <span>Try Interactive Waveform Demo</span>
        </Link>
      </div> */}
    </div>
  )
}

export default Home