// frontend/src/pages/RecentlyPlayedPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  History, 
  Clock, 
  Music, 
  Headphones, 
  Play, 
  Trash2, 
  Filter,
  Calendar,
  TrendingUp,
  BarChart3,
  X,
  CheckCircle,
  Download,
  ChevronLeft,
  ChevronRight,
  Search,
  ExternalLink
} from 'lucide-react';
import { useRecentlyPlayed } from '../context/RecentlyPlayedContext';
import { usePlayer } from '../context/PlayerContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const RecentlyPlayedPage = () => {
  const { 
    recentlyPlayed, 
    loading, 
    error,
    fetchRecentlyPlayed,
    clearRecentlyPlayed,
    fetchResumableItems,
    resumableItems
  } = useRecentlyPlayed();
  
  const { playTrack, playEpisode } = usePlayer();
  
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'tracks', 'podcasts'
  const [timeFilter, setTimeFilter] = useState('all'); // 'all', 'today', 'week', 'month'
  const [sortBy, setSortBy] = useState('recent'); // 'recent', 'plays', 'duration'
  const [selectedItems, setSelectedItems] = useState([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [searchTerm, setSearchTerm] = useState('');
  
  useEffect(() => {
    loadData();
  }, [page, activeFilter]);

  useEffect(() => {
    fetchResumableItems();
  }, []);

  const loadData = async () => {
    try {
      const type = activeFilter === 'all' ? 'all' : 
                   activeFilter === 'tracks' ? 'track' : 'episode';
      await fetchRecentlyPlayed(itemsPerPage, page, type);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: diffDays > 365 ? 'numeric' : undefined
    });
  };

  const handlePlayItem = (item) => {
    const itemData = item.track || item.episode;
    if (!itemData) return;

    if (item.track) {
      playTrack({
        ...itemData,
        id: item.track_id,
        audio_url: itemData.audio_url || `/api/music/stream/${item.track_id}`
      }, item.progress);
    } else if (item.episode) {
      playEpisode({
        ...itemData,
        id: item.episode_id,
        podcast: item.episode?.podcast_show || { title: 'Podcast' },
        audio_url: itemData.audio_url || `/api/podcast/stream/${item.episode_id}`
      }, item.progress);
    }
  };

  const handleSelectItem = (itemId) => {
    setSelectedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSelectAll = () => {
    if (selectedItems.length === recentlyPlayed.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(recentlyPlayed.map(item => item.id));
    }
  };

  const filteredItems = () => {
    let items = [...recentlyPlayed];
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      items = items.filter(item => {
        const title = (item.track?.title || item.episode?.title || '').toLowerCase();
        const artist = (item.track?.artist || item.episode?.podcast_show?.author || '').toLowerCase();
        return title.includes(term) || artist.includes(term);
      });
    }
    
    // Filter by time
    if (timeFilter !== 'all') {
      const now = new Date();
      let cutoffDate;
      
      switch (timeFilter) {
        case 'today':
          cutoffDate = new Date(now.setHours(0, 0, 0, 0));
          break;
        case 'week':
          cutoffDate = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
          break;
        case 'month':
          cutoffDate = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
          break;
      }
      
      items = items.filter(item => new Date(item.played_at) >= cutoffDate);
    }
    
    // Sort
    if (sortBy === 'plays') {
      items.sort((a, b) => (b.track?.play_count || 0) - (a.track?.play_count || 0));
    } else if (sortBy === 'duration') {
      items.sort((a, b) => b.total_duration - a.total_duration);
    } else {
      items.sort((a, b) => new Date(b.played_at) - new Date(a.played_at));
    }
    
    return items;
  };

  const getStats = () => {
    const items = filteredItems();
    const totalPlays = items.length;
    const totalTime = items.reduce((sum, item) => sum + (item.total_duration || 0), 0);
    const avgPlayTime = totalPlays > 0 ? Math.round(totalTime / totalPlays) : 0;
    
    return { totalPlays, totalTime, avgPlayTime };
  };

  const stats = getStats();

  if (loading && !recentlyPlayed.length) {
    return (
      <div className="min-h-screen bg-dark pt-20 px-6">
        <div className="max-w-7xl mx-auto">
          <LoadingSpinner 
            size="large" 
            text="Loading your listening history..." 
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark pt-20 px-4 md:px-6 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl">
                <History className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">Listening History</h1>
                <p className="text-gray-400">
                  Your recently played tracks and podcasts
                </p>
              </div>
            </div>
            
            {recentlyPlayed.length > 0 && (
              <div className="flex items-center gap-3">
                {selectedItems.length > 0 && (
                  <button
                    onClick={() => {
                      // Implement delete selected
                      setSelectedItems([]);
                    }}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove Selected ({selectedItems.length})
                  </button>
                )}
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 transition flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All
                </button>
              </div>
            )}
          </div>

          {/* Quick Stats */}
          {recentlyPlayed.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/10 rounded-xl p-4 border border-blue-800/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Plays</p>
                    <h3 className="text-2xl font-bold text-white">
                      {stats.totalPlays.toLocaleString()}
                    </h3>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-400" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/10 rounded-xl p-4 border border-purple-800/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Time</p>
                    <h3 className="text-2xl font-bold text-white">
                      {formatTime(stats.totalTime)}
                    </h3>
                  </div>
                  <Clock className="w-8 h-8 text-purple-400" />
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-900/20 to-green-800/10 rounded-xl p-4 border border-green-800/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Avg Play Time</p>
                    <h3 className="text-2xl font-bold text-white">
                      {formatTime(stats.avgPlayTime)}
                    </h3>
                  </div>
                  <BarChart3 className="w-8 h-8 text-green-400" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search in your history..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-900/50 border border-gray-800 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="bg-gray-900/50 rounded-xl p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <span className="text-gray-300">Filter:</span>
              </div>
              
              {/* Type Filter */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`px-3 py-1.5 rounded-lg transition ${activeFilter === 'all' ? 'bg-primary text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                >
                  All
                </button>
                <button
                  onClick={() => setActiveFilter('tracks')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${activeFilter === 'tracks' ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                >
                  <Music className="w-4 h-4" />
                  Tracks
                </button>
                <button
                  onClick={() => setActiveFilter('podcasts')}
                  className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${activeFilter === 'podcasts' ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                >
                  <Headphones className="w-4 h-4" />
                  Podcasts
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Time Filter */}
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-gray-400" />
                <select 
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value)}
                  className="bg-gray-800 text-white rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>

              {/* Sort By */}
              <div className="flex items-center gap-2">
                <span className="text-gray-300">Sort by:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-800 text-white rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="recent">Most Recent</option>
                  <option value="plays">Most Plays</option>
                  <option value="duration">Duration</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6">
            <ErrorMessage 
              message={error} 
              onRetry={loadData} 
            />
          </div>
        )}

        {/* Content */}
        {filteredItems().length === 0 ? (
          <div className="text-center py-16 bg-gray-900/30 rounded-xl">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-800 rounded-full flex items-center justify-center">
              <History className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              {searchTerm ? 'No results found' : 'No Listening History'}
            </h3>
            <p className="text-gray-400 max-w-md mx-auto mb-6">
              {searchTerm 
                ? 'Try a different search term or clear the search'
                : 'Your recently played tracks and podcasts will appear here. Start playing some music to build your history!'
              }
            </p>
            {searchTerm ? (
              <button
                onClick={() => setSearchTerm('')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition"
              >
                Clear Search
              </button>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/80 transition"
              >
                <Play className="w-5 h-5" />
                Start Listening
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Resumable Section */}
            {resumableItems.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-primary" />
                    Continue Listening
                  </h2>
                  <span className="text-sm text-gray-400">
                    {resumableItems.length} items
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resumableItems.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="bg-gray-900/50 rounded-xl p-4 hover:bg-gray-800/70 transition cursor-pointer"
                      onClick={() => handlePlayItem(item)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-lg bg-gray-800 overflow-hidden">
                            {item.cover_image ? (
                              <img
                                src={item.cover_image}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                {item.type === 'track' ? (
                                  <Music className="w-6 h-6 text-gray-400" />
                                ) : (
                                  <Headphones className="w-6 h-6 text-gray-400" />
                                )}
                              </div>
                            )}
                          </div>
                          <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1">
                            <Play className="w-3 h-3 text-white" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-white truncate">{item.title}</h4>
                          <p className="text-gray-400 text-sm truncate">{item.artist}</p>
                          <div className="mt-1">
                            <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-primary rounded-full"
                                style={{ 
                                  width: `${Math.round((item.last_position / item.duration) * 100)}%` 
                                }}
                              />
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Resume from {formatTime(item.last_position)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History List */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">
                  History ({filteredItems().length})
                </h2>
                {recentlyPlayed.length > 0 && (
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedItems.length === filteredItems().length}
                        onChange={handleSelectAll}
                        className="rounded bg-gray-700 border-gray-600 text-primary focus:ring-primary"
                      />
                      <span className="text-sm text-gray-300">
                        Select all
                      </span>
                    </label>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {filteredItems().map((item) => {
                  const itemData = item.track || item.episode;
                  const isTrack = !!item.track;
                  
                  return (
                    <div
                      key={item.id}
                      className={`group flex items-center gap-4 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-800/70 transition ${selectedItems.includes(item.id) ? 'ring-2 ring-primary' : ''}`}
                    >
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => handleSelectItem(item.id)}
                        className="rounded bg-gray-700 border-gray-600 text-primary focus:ring-primary"
                      />

                      {/* Cover */}
                      <div 
                        className="relative flex-shrink-0 cursor-pointer"
                        onClick={() => handlePlayItem(item)}
                      >
                        <div className="w-14 h-14 rounded-lg bg-gray-800 overflow-hidden">
                          {itemData?.cover_image ? (
                            <img
                              src={itemData.cover_image}
                              alt={itemData.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {isTrack ? (
                                <Music className="w-8 h-8 text-gray-400" />
                              ) : (
                                <Headphones className="w-8 h-8 text-gray-400" />
                              )}
                            </div>
                          )}
                        </div>
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Play className="w-6 h-6 text-white" />
                        </div>
                      </div>

                      {/* Info */}
                      <div 
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => handlePlayItem(item)}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-white truncate">
                              {itemData?.title || 'Unknown'}
                            </h4>
                            <p className="text-gray-400 text-sm truncate">
                              {isTrack ? itemData?.artist : itemData?.podcast_show?.author}
                            </p>
                            
                            <div className="flex items-center gap-3 mt-1">
                              <span className={`text-xs px-2 py-1 rounded-full ${isTrack ? 'bg-blue-900/30 text-blue-400' : 'bg-purple-900/30 text-purple-400'}`}>
                                {isTrack ? 'Track' : 'Podcast'}
                              </span>
                              {item.completed && (
                                <span className="text-xs px-2 py-1 bg-green-900/30 text-green-400 rounded-full flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" />
                                  Completed
                                </span>
                              )}
                              <span className="text-xs text-gray-500">
                                {formatDate(item.played_at)}
                              </span>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-sm text-gray-400">
                              {formatTime(item.progress)} / {formatTime(item.total_duration)}
                            </div>
                            {!item.completed && item.progress > 0 && (
                              <div className="text-xs text-primary mt-1">
                                {Math.round((item.progress / item.total_duration) * 100)}% played
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Progress bar */}
                        {item.progress > 0 && (
                          <div className="mt-3">
                            <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${item.completed ? 'bg-green-500' : 'bg-primary'} rounded-full`}
                                style={{ 
                                  width: `${Math.min(100, Math.round((item.progress / item.total_duration) * 100))}%` 
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePlayItem(item)}
                          className="p-2 bg-gray-800 hover:bg-primary rounded-lg transition"
                          title="Play"
                        >
                          <Play className="w-4 h-4 text-white" />
                        </button>
                        {isTrack && item.track_id && (
                          <Link
                            to={`/track/${item.track_id}`}
                            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition"
                            title="View Details"
                          >
                            <ExternalLink className="w-4 h-4 text-gray-400 hover:text-white" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {recentlyPlayed.length >= itemsPerPage && (
                <div className="flex items-center justify-between mt-8">
                  <button
                    onClick={() => setPage(prev => Math.max(1, prev - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <span className="text-gray-400">
                    Page {page}
                  </span>
                  <button
                    onClick={() => setPage(prev => prev + 1)}
                    disabled={recentlyPlayed.length < itemsPerPage}
                    className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Clear Confirmation Modal */}
        {showClearConfirm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-gray-900 rounded-xl w-full max-w-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <Trash2 className="w-6 h-6 text-red-400" />
                <h3 className="text-lg font-bold text-white">Clear All History?</h3>
              </div>
              
              <p className="text-gray-300 mb-6">
                This will permanently remove all your listening history ({recentlyPlayed.length} items). 
                This action cannot be undone.
              </p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await clearRecentlyPlayed();
                    setShowClearConfirm(false);
                    setSelectedItems([]);
                  }}
                  className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white transition"
                >
                  Clear All History
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentlyPlayedPage;