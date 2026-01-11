// frontend/src/components/RecentlyPlayedSection.jsx
import React, { useState, useEffect } from 'react';
import { Clock, Play, Pause, History, X } from 'lucide-react';
import { useRecentlyPlayed } from '../context/RecentlyPlayedContext';
import { usePlayer } from '../context/PlayerContext';

const RecentlyPlayedSection = () => {
  const { 
    recentlyPlayed, 
    resumableItems, 
    continueListening, 
    loading, 
    fetchRecentlyPlayed,
    clearRecentlyPlayed 
  } = useRecentlyPlayed();
  
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();
  const [activeTab, setActiveTab] = useState('continue'); // 'continue', 'recent', 'resume'
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    fetchRecentlyPlayed(10, 1, 'all');
  }, [fetchRecentlyPlayed]);

  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) {
      return 'Just now';
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else {
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    }
  };

  const handleResumePlayback = (item) => {
    if (item.type === 'track') {
      playTrack({
        id: item.track_id,
        title: item.title,
        artist: item.artist,
        duration: item.duration,
        cover_image: item.cover_image,
        // audio_url: item.type === 'track' ? `/api/music/stream/${item.track_id}` : `/api/podcast/stream/${item.episode_id}`
        audio_url: `/api/music/stream/${item.track_id}` 
      }, item.type);
    }
  };

  const handleClearHistory = async () => {
    await clearRecentlyPlayed();
    setShowClearConfirm(false);
  };

  const getActiveItems = () => {
    switch (activeTab) {
      case 'continue':
        return continueListening;
      case 'recent':
        return recentlyPlayed;
      case 'resume':
        return resumableItems;
      default:
        return continueListening;
    }
  };

  const activeItems = getActiveItems();

  if (loading && recentlyPlayed.length === 0) {
    return (
      <div className="bg-gray-900/50 rounded-xl p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <p className="mt-4 text-gray-400">Loading listening history...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <History className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-bold text-white">Your Listening</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowClearConfirm(true)}
            className="px-3 py-1 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg text-gray-300 transition"
          >
            Clear History
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 mb-6">
        <button
          onClick={() => setActiveTab('continue')}
          className={`flex-1 py-3 text-center font-medium ${
            activeTab === 'continue'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Continue Listening
        </button>
        <button
          onClick={() => setActiveTab('recent')}
          className={`flex-1 py-3 text-center font-medium ${
            activeTab === 'recent'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Recently Played
        </button>
        <button
          onClick={() => setActiveTab('resume')}
          className={`flex-1 py-3 text-center font-medium ${
            activeTab === 'resume'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Resume
        </button>
      </div>

      {/* Content */}
      {activeItems.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-20 h-20 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
            <History className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">
            {activeTab === 'continue' && 'Nothing to continue'}
            {activeTab === 'recent' && 'No recent plays'}
            {activeTab === 'resume' && 'Nothing to resume'}
          </h3>
          <p className="text-gray-400">
            {activeTab === 'continue' && 'Play some music to see it here'}
            {activeTab === 'recent' && 'Your listening history will appear here'}
            {activeTab === 'resume' && 'Finish playing tracks to resume them later'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {activeItems.map((item) => {
            const isCurrentPlaying = currentTrack?.id === (item.track_id || item.episode_id);
            const resumePercentage = item.last_position && item.duration 
              ? Math.min(100, Math.round((item.last_position / item.duration) * 100))
              : 0;
            
            return (
              <div
                key={`${item.type}-${item.id}`}
                className={`flex items-center gap-4 p-4 bg-gray-800/50 rounded-lg hover:bg-gray-700/50 transition ${
                  isCurrentPlaying ? 'bg-primary/10' : ''
                }`}
              >
                {/* Cover */}
                <div className="relative">
                  <div className="w-14 h-14 rounded-lg bg-gray-700 overflow-hidden">
                    {item.cover_image ? (
                      <img
                        src={item.cover_image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-lg">♪</span>
                      </div>
                    )}
                  </div>
                  
                  {isCurrentPlaying && isPlaying && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="animate-ping w-3 h-3 rounded-full bg-primary"></div>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-white truncate">{item.title}</h3>
                      <p className="text-gray-400 text-sm truncate">{item.artist}</p>
                      
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs px-2 py-1 bg-gray-900 rounded-full text-gray-300">
                          {item.type === 'track' ? 'Song' : 'Podcast'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(item.played_at)}
                        </span>
                      </div>
                    </div>
                    
                    {item.last_position > 0 && (
                      <div className="text-right">
                        <div className="text-sm text-gray-400">
                          {formatTime(item.last_position)} / {formatTime(item.duration)}
                        </div>
                        <div className="text-xs text-primary mt-1">
                          {resumePercentage}% played
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Progress bar */}
                  {item.last_position > 0 && !item.completed && (
                    <div className="mt-3">
                      <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${resumePercentage}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
                        <span>Resume from {formatTime(item.last_position)}</span>
                        <span>{formatTime(item.duration - item.last_position)} left</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (isCurrentPlaying) {
                        togglePlay();
                      } else {
                        handleResumePlayback(item);
                      }
                    }}
                    className="p-3 bg-primary hover:bg-primary/80 rounded-full transition"
                  >
                    {isCurrentPlaying && isPlaying ? (
                      <Pause className="w-5 h-5 text-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      {recentlyPlayed.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-800">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>Total plays: {recentlyPlayed.length}</span>
            </div>
            <button
              onClick={() => fetchRecentlyPlayed(20, 1, 'all')}
              className="text-primary hover:text-primary/80 transition"
            >
              View All
            </button>
          </div>
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-xl w-full max-w-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <X className="w-6 h-6 text-red-400" />
              <h3 className="text-lg font-bold text-white">Clear Listening History?</h3>
            </div>
            
            <p className="text-gray-300 mb-6">
              This will remove all your recently played tracks and playback history. 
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
                onClick={handleClearHistory}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-white transition"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentlyPlayedSection;