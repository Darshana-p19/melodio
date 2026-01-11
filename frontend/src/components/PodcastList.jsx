import React, { useState, useEffect } from 'react';
import { Play, Headphones, Users, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import axios from 'axios';

const PodcastList = ({ category = null }) => {
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedPodcast, setExpandedPodcast] = useState(null);
  
  const { playEpisode } = usePlayer();

  useEffect(() => {
    fetchPodcasts();
  }, []);

  // const fetchPodcasts = async () => {
  //   try {
  //     setLoading(true);
  //     setError(null);
      
  //     // Try your Flask backend endpoint
  //     const response = await axios.get('http://localhost:5000/api/podcast');
      
  //     // Handle different response formats
  //     const data = response.data;
  //     console.log('Podcast API response:', data);
      
  //     if (data.success && data.podcasts) {
  //       setPodcasts(data.podcasts);
  //     } else if (Array.isArray(data)) {
  //       setPodcasts(data);
  //     } else if (data.podcasts && Array.isArray(data.podcasts)) {
  //       setPodcasts(data.podcasts);
  //     } else {
  //       // Fallback to mock data if API returns unexpected format
  //       console.log('Using fallback podcast data');
  //       setPodcasts(generateMockPodcasts());
  //     }
      
  //   } catch (error) {
  //     console.error('Error fetching podcasts:', error);
  //     setError('Failed to load podcasts. Using sample data.');
  //     // Fallback to mock data
  //     setPodcasts(generateMockPodcasts());
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // Generate mock podcasts for fallback
  
  // PodcastList.jsx - Update the fetchPodcasts function
const fetchPodcasts = async () => {
  try {
    setLoading(true);
    setError(null);
    
    // Use the mock endpoint directly
    const response = await axios.get('http://localhost:5000/api/podcast/');
    
    const data = response.data;
    console.log('Podcast API response:', data);
    
    if (data.success && data.podcasts) {
      setPodcasts(data.podcasts);
    } else if (Array.isArray(data)) {
      setPodcasts(data);
    } else {
      // Fallback to mock data
      setPodcasts(generateMockPodcasts());
    }
    
  } catch (error) {
    console.error('Error fetching podcasts:', error);
    setError('Failed to load podcasts. Using sample data.');
    setPodcasts(generateMockPodcasts());
  } finally {
    setLoading(false);
  }
};

// Add this function for mock data
const generateMockPodcasts = () => {
  return Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    title: `Podcast Title ${i + 1}`,
    author: `Host ${i + 1}`,
    description: `This is a description for podcast ${i + 1}`,
    category: ['Technology', 'News', 'Science', 'Business', 'Entertainment'][i % 5],
    total_episodes: Math.floor(Math.random() * 100) + 20,
    cover_image: `https://picsum.photos/300/300?podcast=${i}`,
    rating: (Math.random() * 5).toFixed(1),
    created_at: new Date(Date.now() - i * 86400000).toISOString()
  }));
};
  
  // const generateMockPodcasts = () => {
  //   return Array.from({ length: 8 }, (_, i) => ({
  //     id: i + 1,
  //     title: `Tech Talk ${i + 1}`,
  //     author: `Host ${i + 1}`,
  //     description: `Interesting discussions about technology, innovation, and the future. Episode ${i + 1} covers exciting topics.`,
  //     cover_image: `https://picsum.photos/300/300?podcast=${i}`,
  //     category: ['Technology', 'Business', 'Health', 'Entertainment', 'Education'][i % 5],
  //     total_episodes: 10 + i,
  //     episodes: Array.from({ length: 3 }, (_, j) => ({
  //       id: j + 1,
  //       title: `Episode ${j + 1}: Learning React in 2024`,
  //       description: `Deep dive into React concepts and best practices.`,
  //       duration: 1200 + (j * 300), // 20-30 minutes
  //       audio_url: `http://localhost:5000/api/podcast/stream/${j + 1}`,
  //       published_date: new Date(Date.now() - j * 86400000).toISOString()
  //     }))
  //   }));
  // };

  // Filter by category if provided
  const filteredPodcasts = category
    ? podcasts.filter(podcast => podcast.category === category)
    : podcasts;

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const toggleEpisodes = (podcastId) => {
    setExpandedPodcast(expandedPodcast === podcastId ? null : podcastId);
  };

  const handlePlayEpisode = (episode, podcast) => {
    console.log('Playing episode:', episode, 'from podcast:', podcast);
    playEpisode({
      ...episode,
      podcastTitle: podcast.title,
      cover_image: podcast.cover_image || 'https://picsum.photos/300/300?music'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-400">Loading podcasts...</p>
      </div>
    );
  }

  if (error && podcasts.length === 0) {
    return (
      <div className="bg-red-900/20 border border-red-800 rounded-xl p-6">
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5">⚠️</div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-1">Error Loading Podcasts</h3>
            <p className="text-gray-300 mb-4">{error}</p>
            <button
              onClick={fetchPodcasts}
              className="px-4 py-2 bg-red-700 hover:bg-red-600 rounded-lg text-white transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">
          {category ? `${category} Podcasts` : 'All Podcasts'}
          <span className="text-gray-400 text-sm ml-2">({filteredPodcasts.length} podcasts)</span>
        </h2>
        
        {error && (
          <div className="text-sm text-yellow-400 bg-yellow-900/30 px-3 py-1 rounded">
            ⚠️ {error}
          </div>
        )}
      </div>
      
      {filteredPodcasts.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
            <Headphones className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-400">No podcasts found{category ? ` in ${category}` : ''}</p>
          <button
            onClick={fetchPodcasts}
            className="mt-4 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition"
          >
            Refresh
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPodcasts.map((podcast) => (
            <div
              key={podcast.id}
              className="bg-gray-900/50 rounded-xl p-6 hover:bg-gray-800/70 transition-all duration-300"
            >
              <div className="flex gap-4">
                {/* Podcast Cover */}
                <div className="relative">
                  <img
                    src={podcast.cover_image || 'https://picsum.photos/300/300?music'}
                    alt={podcast.title}
                    className="w-24 h-24 rounded-xl object-cover"
                    onError={(e) => {
                      e.target.src = 'https://picsum.photos/300/300?music';
                    }}
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center cursor-pointer">
                    <Play className="w-8 h-8 text-white" fill="white" />
                  </div>
                </div>

                {/* Podcast Info */}
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1 hover:text-primary transition cursor-pointer">
                        {podcast.title}
                      </h3>
                      <p className="text-gray-400 mb-2">{podcast.author || 'Unknown Host'}</p>
                      <p className="text-sm text-gray-300 line-clamp-2">
                        {podcast.description || 'No description available.'}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => toggleEpisodes(podcast.id)}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white text-sm transition"
                    >
                      {expandedPodcast === podcast.id ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          Hide Episodes
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          Show Episodes
                        </>
                      )}
                    </button>
                  </div>

                  {/* Podcast Stats */}
                  <div className="flex items-center gap-6 mt-4 text-sm text-gray-400">
                    <div className="flex items-center gap-2">
                      <Headphones className="w-4 h-4" />
                      <span>{podcast.total_episodes || 0} episodes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>Category: {podcast.category || 'Uncategorized'}</span>
                    </div>
                    {podcast.created_at && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(podcast.created_at)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Episodes List */}
              {expandedPodcast === podcast.id && (
                <div className="mt-6 border-t border-gray-800 pt-6">
                  <h4 className="text-lg font-semibold text-white mb-4">Episodes</h4>
                  
                  {(!podcast.episodes || podcast.episodes.length === 0) ? (
                    <div className="text-center py-6">
                      <p className="text-gray-400">No episodes available for this podcast</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {podcast.episodes.map((episode) => (
                        <div
                          key={episode.id}
                          className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition cursor-pointer group"
                          onClick={() => handlePlayEpisode(episode, podcast)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center group-hover:bg-primary transition">
                              <Play className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <h5 className="text-white font-medium group-hover:text-primary transition">
                                {episode.title}
                              </h5>
                              <div className="flex items-center gap-4 text-sm text-gray-400">
                                <span>{formatDuration(episode.duration || 0)}</span>
                                {episode.published_date && (
                                  <span>{formatDate(episode.published_date)}</span>
                                )}
                              </div>
                              {episode.description && (
                                <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                                  {episode.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePlayEpisode(episode, podcast);
                            }}
                            className="px-3 py-1 bg-primary hover:bg-primary/80 rounded-full text-white text-sm transition"
                          >
                            Play Now
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PodcastList;