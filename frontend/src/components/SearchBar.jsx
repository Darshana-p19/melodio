import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Clock, TrendingUp, Music, Podcast } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [trendingSearches, setTrendingSearches] = useState([]);
  
  const searchRef = useRef(null);
  const navigate = useNavigate();
  
  const API_BASE = 'http://localhost:5000/api';

  // Fetch recent and trending searches
  useEffect(() => {
    fetchRecentSearches();
    fetchTrendingSearches();
  }, []);

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search for suggestions
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2) {
        fetchSuggestions();
      } else {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const fetchSuggestions = async () => {
    try {
      const response = await fetch(`${API_BASE}/search/suggestions?q=${encodeURIComponent(query)}`);
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  // const fetchRecentSearches = async () => {
  //   try {
  //     const token = localStorage.getItem('token');
  //     const response = await fetch(`${API_BASE}/search/recent`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`,
  //       },
  //     });
  //     if (response.ok) {
  //       const data = await response.json();
  //       setRecentSearches(data.recent_searches || []);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching recent searches:', error);
  //     // Mock data for development
  //     setRecentSearches([
  //       { term: 'The Weeknd', type: 'artist' },
  //       { term: 'True Crime', type: 'category' },
  //       { term: 'Workout Mix', type: 'playlist' },
  //     ]);
  //   }
  // };

  // const fetchTrendingSearches = async () => {
  //   try {
  //     const response = await fetch(`${API_BASE}/search/trending`);
  //     if (response.ok) {
  //       const data = await response.json();
  //       setTrendingSearches(data.trending || []);
  //     }
  //   } catch (error) {
  //     console.error('Error fetching trending searches:', error);
  //   }
  // };

  // In SearchBar.jsx
const fetchRecentSearches = async () => {
  try {
    // This endpoint might not exist - either create it or remove the call
    const response = await fetch('http://localhost:5000/api/search/recent');
    if (response.ok) {
      const data = await response.json();
      setRecentSearches(data.searches || []);
    }
  } catch (error) {
    console.log('Could not fetch recent searches, using empty list');
    setRecentSearches([]); // Just set empty array instead of error
  }
};

const fetchTrendingSearches = async () => {
  try {
    // This endpoint might not exist - either create it or remove the call
    const response = await fetch('http://localhost:5000/api/search/trending');
    if (response.ok) {
      const data = await response.json();
      setTrendingSearches(data.trending || []);
    }
  } catch (error) {
    console.log('Could not fetch trending searches, using mock data');
    setTrendingSearches([]); // Just set empty array
  }
};

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
      // Save to recent searches (would be done via API in real app)
      saveRecentSearch(query.trim());
    }
  };

  const saveRecentSearch = (term) => {
    // In a real app, this would be an API call
    const newRecent = [{ term, type: 'search' }, ...recentSearches.slice(0, 4)];
    setRecentSearches(newRecent);
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'track') {
      navigate(`/track/${suggestion.id}`);
    } else if (suggestion.type === 'podcast') {
      navigate(`/podcast/${suggestion.id}`);
    } else {
      setQuery(suggestion.title);
      navigate(`/search?q=${encodeURIComponent(suggestion.title)}`);
    }
    setShowSuggestions(false);
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const renderIcon = (type) => {
    switch (type) {
      case 'track':
        return <Music className="w-4 h-4" />;
      case 'podcast':
        return <Podcast className="w-4 h-4" />;
      case 'artist':
        return <Music className="w-4 h-4" />;
      case 'genre':
        return <Music className="w-4 h-4" />;
      default:
        return <Search className="w-4 h-4" />;
    }
  };

  return (
    <div className="relative w-full max-w-2xl" ref={searchRef}>
      <form onSubmit={handleSearch} className="relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Search tracks, podcasts, artists..."
            className="w-full pl-12 pr-12 py-3 bg-gray-900 border border-gray-800 rounded-full text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Search Button (optional) */}
        <button
          type="submit"
          className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-2 bg-primary hover:bg-primary/80 rounded-full text-sm text-white transition"
        >
          Search
        </button>
      </form>

      {/* Suggestions Dropdown */}
      {showSuggestions && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-gray-900 border border-gray-800 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto">
          {/* Recent Searches */}
          {query.length === 0 && recentSearches.length > 0 && (
            <div className="p-4 border-b border-gray-800">
              <div className="flex items-center gap-2 text-gray-400 mb-3">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">Recent Searches</span>
              </div>
              <div className="space-y-2">
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setQuery(search.term);
                      navigate(`/search?q=${encodeURIComponent(search.term)}`);
                    }}
                    className="flex items-center gap-3 w-full p-2 hover:bg-gray-800 rounded-lg transition text-left"
                  >
                    <Search className="w-4 h-4 text-gray-500" />
                    <span className="text-white">{search.term}</span>
                    <span className="ml-auto text-xs text-gray-500 capitalize">
                      {search.type}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Trending Searches */}
          {query.length === 0 && trendingSearches.length > 0 && (
            <div className="p-4 border-b border-gray-800">
              <div className="flex items-center gap-2 text-gray-400 mb-3">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">Trending Now</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {trendingSearches.map((trend, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setQuery(trend.term);
                      navigate(`/search?q=${encodeURIComponent(trend.term)}`);
                    }}
                    className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-full text-sm text-gray-300 hover:text-white transition"
                  >
                    {trend.term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Suggestions */}
          {query.length >= 2 && (
            <div className="p-2">
              {suggestions.length > 0 ? (
                <div className="space-y-1">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={`${suggestion.type}-${suggestion.id || index}`}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="flex items-center gap-3 w-full p-3 hover:bg-gray-800 rounded-lg transition"
                    >
                      <div className="w-8 h-8 rounded bg-gray-800 flex items-center justify-center">
                        {renderIcon(suggestion.type)}
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-medium text-white truncate">
                          {suggestion.title}
                        </div>
                        <div className="text-sm text-gray-400 truncate">
                          {suggestion.subtitle}
                        </div>
                      </div>
                      <div className="text-xs px-2 py-1 bg-gray-800 rounded-full text-gray-300 capitalize">
                        {suggestion.type}
                      </div>
                    </button>
                  ))}
                </div>
              ) : query.length >= 2 ? (
                <div className="p-4 text-center text-gray-500">
                  No results found for "{query}"
                </div>
              ) : null}
            </div>
          )}

          {/* Quick Search Tips */}
          {query.length === 0 && (
            <div className="p-4 border-t border-gray-800">
              <div className="text-xs text-gray-500 mb-2">Try searching for:</div>
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-300">
                  artist:"The Weeknd"
                </span>
                <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-300">
                  genre:rock
                </span>
                <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-300">
                  podcast:true crime
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;