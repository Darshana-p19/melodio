import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, Music, Podcast, Users, Calendar, Clock } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const typeParam = searchParams.get('type') || 'all';
  
  const [searchType, setSearchType] = useState(typeParam);
  const [results, setResults] = useState({ tracks: [], podcasts: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalResults, setTotalResults] = useState(0);
  
  const { playTrack, playEpisode } = usePlayer();
  
  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query, searchType]);

  const performSearch = async () => {
    if (!query || query.length < 2) {
      setResults({ tracks: [], podcasts: [] });
      setTotalResults(0);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      let endpoint = `${API_BASE}/search`;
      if (searchType === 'track') endpoint = `${API_BASE}/search/tracks`;
      if (searchType === 'podcast') endpoint = `${API_BASE}/search/podcasts`;

      const response = await fetch(`${endpoint}?q=${encodeURIComponent(query)}&type=${searchType}`);
      
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      
      if (searchType === 'track') {
        setResults({ tracks: data.tracks || [], podcasts: [] });
        setTotalResults(data.total || 0);
      } else if (searchType === 'podcast') {
        setResults({ tracks: [], podcasts: data.podcasts || [] });
        setTotalResults(data.total || 0);
      } else {
        setResults(data.results || { tracks: [], podcasts: [] });
        setTotalResults(data.total || 0);
      }
      
    } catch (err) {
      console.error('Search error:', err);
      setError('Failed to search. Please try again.');
      // Fallback to mock data
      setResults(getMockSearchResults(query, searchType));
      setTotalResults(5);
    } finally {
      setLoading(false);
    }
  };

  const getMockSearchResults = (searchQuery, type) => {
    const mockTracks = Array.from({ length: 5 }, (_, i) => ({
      id: i + 1,
      title: `${searchQuery} Track ${i + 1}`,
      artist: `Artist ${i + 1}`,
      duration: 180 + (i * 30),
      cover_image: `https://picsum.photos/200/200?track=${i}`,
      genre: ['Pop', 'Rock', 'Hip Hop'][i % 3],
      play_count: 1000 + (i * 500)
    }));

    const mockPodcasts = Array.from({ length: 5 }, (_, i) => ({
      id: i + 1,
      title: `${searchQuery} Podcast ${i + 1}`,
      author: `Author ${i + 1}`,
      description: `A podcast about ${searchQuery.toLowerCase()}`,
      cover_image: `https://picsum.photos/200/200?podcast=${i}`,
      category: ['Technology', 'Comedy', 'News'][i % 3],
      total_episodes: 50 + (i * 10)
    }));

    if (type === 'track') return { tracks: mockTracks, podcasts: [] };
    if (type === 'podcast') return { tracks: [], podcasts: mockPodcasts };
    return { tracks: mockTracks.slice(0, 3), podcasts: mockPodcasts.slice(0, 3) };
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTypeChange = (type) => {
    setSearchType(type);
    navigate(`/search?q=${encodeURIComponent(query)}&type=${type}`);
  };

  return (
    <div className="min-h-screen bg-dark pt-20 px-4 md:px-6 pb-20">
      {/* Search Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Search Results {query && `for "${query}"`}
            </h1>
            {query && (
              <p className="text-gray-400">
                Found {totalResults} {totalResults === 1 ? 'result' : 'results'}
              </p>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              defaultValue={query}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  navigate(`/search?q=${encodeURIComponent(e.target.value)}&type=${searchType}`);
                }
              }}
              placeholder="Continue searching..."
              className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {/* Search Filters */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <div className="flex bg-gray-900 rounded-lg p-1">
              {['all', 'track', 'podcast'].map((type) => (
                <button
                  key={type}
                  onClick={() => handleTypeChange(type)}
                  className={`px-4 py-2 rounded capitalize text-sm ${
                    searchType === type
                      ? 'bg-gray-800 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {type === 'all' ? 'All' : type + 's'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="py-12">
          <LoadingSpinner text={`Searching for "${query}"...`} />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="mb-8">
          <ErrorMessage message={error} onRetry={performSearch} />
        </div>
      )}

      {/* No Results */}
      {!loading && !error && totalResults === 0 && query.length >= 2 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No results found</h3>
          <p className="text-gray-400 mb-6">
            We couldn't find any matches for "{query}"
          </p>
          <div className="space-y-3">
            <p className="text-gray-500 text-sm">Try:</p>
            <ul className="text-gray-400 text-sm space-y-1">
              <li>• Using different keywords</li>
              <li>• Checking your spelling</li>
              <li>• Searching for artists, genres, or podcast categories</li>
            </ul>
          </div>
        </div>
      )}

      {/* Results */}
      {!loading && totalResults > 0 && (
        <div className="space-y-8">
          {/* Tracks Section */}
          {(searchType === 'all' || searchType === 'track') && results.tracks.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Music className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold text-white">Tracks</h2>
                <span className="text-sm text-gray-400 ml-2">
                  ({results.tracks.length})
                </span>
              </div>
              
              <div className="bg-gray-900/50 rounded-xl overflow-hidden">
                <div className="divide-y divide-gray-800">
                  {results.tracks.map((track, index) => (
                    <div
                      key={track.id}
                      className="flex items-center gap-4 p-4 hover:bg-gray-800/50 transition group"
                    >
                      <div className="w-12 text-center">
                        <span className="text-gray-400 group-hover:hidden">
                          {index + 1}
                        </span>
                        <button
                          onClick={() => playTrack(track)}
                          className="hidden group-hover:block text-primary hover:scale-110 transition"
                        >
                          ▶
                        </button>
                      </div>
                      
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-800">
                        {track.cover_image ? (
                          <img
                            src={track.cover_image}
                            alt={track.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Music className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">
                          {track.title}
                        </h3>
                        <p className="text-gray-400 text-sm truncate">
                          {track.artist}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300">
                            {track.genre || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {track.play_count?.toLocaleString() || '0'} plays
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-500">
                        {formatDuration(track.duration)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Podcasts Section */}
          {(searchType === 'all' || searchType === 'podcast') && results.podcasts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Podcast className="w-5 h-5 text-purple-500" />
                <h2 className="text-xl font-bold text-white">Podcasts</h2>
                <span className="text-sm text-gray-400 ml-2">
                  ({results.podcasts.length})
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {results.podcasts.map((podcast) => (
                  <div
                    key={podcast.id}
                    className="bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/50 transition group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-800">
                        {podcast.cover_image ? (
                          <img
                            src={podcast.cover_image}
                            alt={podcast.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Podcast className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-white truncate">
                          {podcast.title}
                        </h3>
                        <p className="text-gray-400 text-sm truncate mb-2">
                          {podcast.author}
                        </p>
                        <div className="flex items-center gap-3">
                          <span className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300">
                            {podcast.category || 'Uncategorized'}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {podcast.total_episodes || 0} episodes
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {podcast.description && (
                      <p className="text-gray-500 text-sm mt-3 line-clamp-2">
                        {podcast.description}
                      </p>
                    )}
                    
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => navigate(`/podcast/${podcast.id}`)}
                        className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-white transition"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => {
                          // Navigate to first episode or podcast page
                          navigate(`/podcast/${podcast.id}`);
                        }}
                        className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg text-sm text-purple-300 transition"
                      >
                        Listen
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State - No Search Yet */}
      {!loading && !error && query.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Start Searching</h3>
          <p className="text-gray-400 mb-6">
            Search for tracks, podcasts, artists, or genres
          </p>
          <div className="max-w-md mx-auto space-y-4">
            <div className="text-left">
              <h4 className="text-gray-300 mb-2">Try searching for:</h4>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => navigate('/search?q=The+Weeknd&type=track')}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-full text-sm text-gray-300 transition"
                >
                  The Weeknd
                </button>
                <button
                  onClick={() => navigate('/search?q=true+crime&type=podcast')}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-full text-sm text-gray-300 transition"
                >
                  True Crime
                </button>
                <button
                  onClick={() => navigate('/search?q=hip+hop&type=track')}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-full text-sm text-gray-300 transition"
                >
                  Hip Hop
                </button>
                <button
                  onClick={() => navigate('/search?q=Joe+Rogan&type=podcast')}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-full text-sm text-gray-300 transition"
                >
                  Joe Rogan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;