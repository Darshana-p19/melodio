// frontend/src/components/ResumeCard.jsx - FIXED VERSION
import React, { useEffect } from 'react';
import { Play, Clock, Music, Headphones } from 'lucide-react';
import { useRecentlyPlayed } from '../context/RecentlyPlayedContext';
import { usePlayer } from '../context/PlayerContext';

const ResumeCard = () => {
  const { 
    resumableItems = [], 
    fetchResumableItems,
    loading 
  } = useRecentlyPlayed();
  
  const { playTrack, playEpisode } = usePlayer();

  useEffect(() => {
    const loadData = async () => {
      if (fetchResumableItems) {
        try {
          await fetchResumableItems();
        } catch (error) {
          console.error('Error loading resume data:', error);
        }
      }
    };
    
    loadData();
  }, []); 

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResume = (item) => {
    if (!item || !playTrack || !playEpisode) return;
    
    try {
      if (item.type === 'track') {
        playTrack({
          id: item.track_id,
          title: item.title || 'Unknown Track',
          artist: item.artist || 'Unknown Artist',
          duration: item.duration || 0,
          cover_image: item.cover_image,
          audio_url: item.audio_url || `/api/music/stream/${item.track_id}`
        }, item.last_position || 0);
      } else {
        playEpisode({
          id: item.episode_id,
          title: item.title || 'Unknown Episode',
          podcast: { title: item.artist || 'Podcast' },
          duration: item.duration || 0,
          cover_image: item.cover_image,
          audio_url: item.audio_url || `/api/podcast/stream/${item.episode_id}`
        }, item.last_position || 0);
      }
    } catch (error) {
      console.error('Error resuming playback:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-gray-800">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  const items = Array.isArray(resumableItems) ? resumableItems : [];
  
  if (items.length === 0) {
    return (
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-primary" />
            <h3 className="text-xl font-bold text-white">Resume Playing</h3>
          </div>
        </div>
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
            <Play className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-400">No items to resume</p>
          <p className="text-gray-500 text-sm mt-1">Play some music to resume later</p>
        </div>
      </div>
    );
  }

  const latestItem = items[0] || {};

  return (
    <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Clock className="w-6 h-6 text-primary" />
          <h3 className="text-xl font-bold text-white">Resume Playing</h3>
        </div>
        <div className="flex items-center gap-2">
          {latestItem.type === 'track' ? (
            <Music className="w-5 h-5 text-blue-400" />
          ) : (
            <Headphones className="w-5 h-5 text-purple-400" />
          )}
          <span className="text-sm text-gray-400">
            {items.length} items
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Latest item - highlighted */}
        <div 
          className="bg-gray-900/50 rounded-lg p-4 cursor-pointer hover:bg-gray-800/70 transition"
          onClick={() => handleResume(latestItem)}
        >
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-lg bg-gray-800 overflow-hidden">
                {latestItem.cover_image ? (
                  <img
                    src={latestItem.cover_image}
                    alt={latestItem.title || 'Item'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    {latestItem.type === 'track' ? (
                      <Music className="w-8 h-8 text-gray-400" />
                    ) : (
                      <Headphones className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                )}
              </div>
              <div className="absolute bottom-0 right-0 bg-primary rounded-full p-1 transform translate-x-1/2 translate-y-1/2">
                <Play className="w-3 h-3 text-white" />
              </div>
            </div>

            <div className="flex-1">
              <h4 className="font-medium text-white truncate">{latestItem.title || 'Unknown'}</h4>
              <p className="text-gray-400 text-sm truncate">{latestItem.artist || 'Unknown'}</p>
              
              <div className="flex items-center justify-between mt-2">
                <div className="text-xs text-gray-500">
                  {latestItem.type === 'track' ? 'Song' : 'Podcast'}
                </div>
                <div className="text-sm text-primary">
                  {formatTime(latestItem.last_position)} / {formatTime(latestItem.duration)}
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-2">
                <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ 
                      width: `${Math.round(((latestItem.last_position || 0) / (latestItem.duration || 1)) * 100)}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Other items (if any) */}
        {items.length > 1 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-300">More to resume</h4>
            {items.slice(1, 3).map((item, index) => (
              <div
                key={item.id || index}
                className="flex items-center gap-3 p-3 bg-gray-900/30 rounded-lg hover:bg-gray-800/50 transition cursor-pointer"
                onClick={() => handleResume(item)}
              >
                <div className="w-10 h-10 rounded bg-gray-800 overflow-hidden">
                  {item.cover_image ? (
                    <img
                      src={item.cover_image}
                      alt={item.title || 'Item'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {item.type === 'track' ? (
                        <Music className="w-5 h-5 text-gray-400" />
                      ) : (
                        <Headphones className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white truncate">{item.title || 'Unknown'}</div>
                  <div className="text-xs text-gray-400 truncate">{item.artist || 'Unknown'}</div>
                </div>
                <div className="text-xs text-gray-500">
                  {formatTime(item.last_position)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {items.length > 3 && (
        <div className="mt-4 pt-4 border-t border-gray-800">
          <div className="text-center">
            <button className="text-sm text-primary hover:text-primary/80 transition">
              View all {items.length} items →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeCard;