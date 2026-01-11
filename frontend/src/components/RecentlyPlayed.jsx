// frontend/src/components/RecentlyPlayed.jsx
import React, { useState, useEffect } from 'react';
import { Clock, Play, MoreVertical, Trash2, Music, Podcast } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

const RecentlyPlayed = () => {
  const { 
    recentlyPlayed, 
    continueListening, 
    playTrack, 
    playEpisode,
    clearRecentlyPlayed,
    loadRecentlyPlayed,
    loadContinueListening 
  } = usePlayer();
  
  const [activeTab, setActiveTab] = useState('recent');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    setLoading(true);
    await Promise.all([
      loadRecentlyPlayed(),
      loadContinueListening()
    ]);
    setLoading(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handlePlayItem = (item) => {
    if (item.type === 'track') {
      playTrack(item.item, item.progress);
    } else {
      playEpisode(item.item, item.progress);
    }
  };

  const renderItem = (item, index) => (
    <div
      key={item.id}
      className="flex items-center gap-4 p-3 hover:bg-gray-800/50 rounded-lg transition"
    >
      {/* Number/Icon */}
      <div className="w-8 text-center">
        {item.progress_percentage > 0 && item.progress_percentage < 100 ? (
          <div className="relative">
            <div className="w-6 h-6 rounded-full border-2 border-primary/50">
              <div 
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(#8b5cf6 ${item.progress_percentage * 3.6}deg, transparent 0deg)`
                }}
              />
            </div>
          </div>
        ) : (
          <span className="text-gray-400 text-sm">{index + 1}</span>
        )}
      </div>

      {/* Cover */}
      <div className="w-12 h-12 rounded-lg bg-gray-700 overflow-hidden flex-shrink-0">
        {item.item?.cover_image ? (
          <img
            src={item.item.cover_image}
            alt={item.item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {item.type === 'track' ? (
              <Music className="w-6 h-6 text-gray-400" />
            ) : (
              <Podcast className="w-6 h-6 text-gray-400" />
            )}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-medium text-white truncate">
              {item.item?.title || 'Unknown'}
            </h4>
            <p className="text-sm text-gray-400 truncate">
              {item.type === 'track' 
                ? item.item?.artist || 'Unknown Artist'
                : item.item?.podcast_title || 'Podcast'}
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">
              {formatDate(item.played_at)}
            </span>
            {item.progress > 0 && (
              <span className="text-xs px-2 py-1 bg-primary/20 text-primary rounded-full">
                {formatTime(item.progress)} / {formatTime(item.duration || 0)}
              </span>
            )}
          </div>
        </div>
        
        {/* Progress bar */}
        {item.progress > 0 && item.duration > 0 && (
          <div className="mt-2">
            <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary"
                style={{ width: `${item.progress_percentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => handlePlayItem(item)}
          className="p-2 hover:bg-gray-700 rounded-full transition"
          title={item.progress > 10 ? "Resume" : "Play"}
        >
          <Play className="w-5 h-5 text-gray-400" />
        </button>
      </div>
    </div>
  );

  const tabs = [
    { id: 'recent', label: 'Recently Played', count: recentlyPlayed.length },
    { id: 'continue', label: 'Continue Listening', count: continueListening.length }
  ];

  return (
    <div className="bg-gray-900/50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Your Listening History</h2>
          <p className="text-gray-400">Track what you've been listening to</p>
        </div>
        
        <button
          onClick={clearRecentlyPlayed}
          className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition"
        >
          <Trash2 className="w-4 h-4" />
          <span className="text-sm">Clear History</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 mb-6">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition relative ${
              activeTab === tab.id
                ? 'text-white'
                : 'text-gray-400 hover:text-gray-300'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-2 px-2 py-0.5 text-xs bg-gray-800 rounded-full">
                {tab.count}
              </span>
            )}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading your history...</p>
        </div>
      ) : (
        <div className="space-y-2">
          {activeTab === 'recent' && (
            <>
              {recentlyPlayed.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No listening history yet</h3>
                  <p className="text-gray-400">Start playing some music or podcasts</p>
                </div>
              ) : (
                recentlyPlayed.map((item, index) => renderItem(item, index))
              )}
            </>
          )}

          {activeTab === 'continue' && (
            <>
              {continueListening.length === 0 ? (
                <div className="text-center py-12">
                  <Play className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">Nothing to continue</h3>
                  <p className="text-gray-400">Finish listening to some tracks or podcasts</p>
                </div>
              ) : (
                continueListening.map((item, index) => renderItem(item, index))
              )}
            </>
          )}
        </div>
      )}

      {/* Stats Summary */}
      {recentlyPlayed.length > 0 && (
        <div className="mt-8 pt-6 border-t border-gray-800">
          <h3 className="text-lg font-medium text-white mb-4">Listening Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/50 p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">Total Plays</p>
              <p className="text-2xl font-bold text-white">
                {recentlyPlayed.length}
              </p>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">In Progress</p>
              <p className="text-2xl font-bold text-primary">
                {continueListening.length}
              </p>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">Music</p>
              <p className="text-2xl font-bold text-white">
                {recentlyPlayed.filter(item => item.type === 'track').length}
              </p>
            </div>
            <div className="bg-gray-800/50 p-4 rounded-lg">
              <p className="text-sm text-gray-400 mb-1">Podcasts</p>
              <p className="text-2xl font-bold text-white">
                {recentlyPlayed.filter(item => item.type === 'episode').length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentlyPlayed;