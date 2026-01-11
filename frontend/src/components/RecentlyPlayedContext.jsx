// frontend/src/context/RecentlyPlayedContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
const RecentlyPlayedContext = createContext();
import { API_CONFIG, buildUrl } from '../api/config';

import { useCallback } from 'react';

// Add this at the top of your component
const RecentlyPlayedSection = () => {
  // ... existing code ...
  
  // ✅ Add debounced fetch function
  const debouncedFetchRecentlyPlayed = useCallback(() => {
    console.log('Fetching recently played...');
    fetchRecentlyPlayed(10, 1, 'all');
  }, [fetchRecentlyPlayed]);
  
  // ✅ Fix the useEffect
  useEffect(() => {
    // Initial fetch on mount
    debouncedFetchRecentlyPlayed();
    
    // ✅ REMOVE any rapid polling here - let the context handle it
    // If you need polling, do it with a longer interval
    const interval = setInterval(debouncedFetchRecentlyPlayed, 300000); // 5 minutes
    
    return () => clearInterval(interval);
  }, [debouncedFetchRecentlyPlayed]); // Only run when the function changes

  useEffect(() => {
    debouncedFetchRecentlyPlayed();
    
    const interval = setInterval(debouncedFetchRecentlyPlayed, 300000); 
    
    return () => clearInterval(interval);
  }, [debouncedFetchRecentlyPlayed]); 

export const useRecentlyPlayed = () => {
  const context = useContext(RecentlyPlayedContext);
  if (!context) {
    throw new Error('useRecentlyPlayed must be used within RecentlyPlayedProvider');
  }
  return context;
};

export const RecentlyPlayedProvider = ({ children }) => {
  const [recentItems, setRecentItems] = useState([]);
  const [continueListening, setContinueListening] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

const API_BASE = 'http://localhost:5000/api';

// Update fetch calls:
// const fetchRecentlyPlayed = async (limit = 20, page = 1, type = 'all') => {
//     try {
//         const headers = getAuthHeaders();
//         if (!headers.Authorization) {
//             setRecentlyPlayed([]);
//             return { items: [], total: 0 };
//         }

//         setLoading(true);
//         const response = await axios.get(`${API_BASE}/`, { // Updated endpoint
//             headers,
//             params: { limit, type } // Removed page as your backend doesn't use it
//         });

//         setRecentlyPlayed(response.data.recently_played || []);
//         return response.data;
//     } catch (error) {
//         console.error('Error fetching recently played:', error);
//         setError(error.message);
//         setRecentlyPlayed([]);
//         return { items: [], total: 0 };
//     } finally {
//         setLoading(false);
//     }
// };

// const fetchResumableItems = async () => {
//     try {
//         const headers = getAuthHeaders();
//         if (!headers.Authorization) {
//             setResumableItems([]);
//             return { items: [] };
//         }

//         const response = await axios.get(`${API_BASE}/resume`, { // Updated endpoint
//             headers
//         });

//         setResumableItems(response.data.resume_items || []);
//         return response.data;
//     } catch (error) {
//         console.error('Error fetching resumable items:', error);
//         setResumableItems([]);
//         return { items: [] };
//     }
// };

// Change the fetch functions to use correct endpoints:

// work
// const fetchRecentlyPlayed = async (limit = 20, page = 1, type = 'all') => {
//   try {
//     const headers = getAuthHeaders();
//     if (!headers.Authorization) {
//       console.log('No authentication, using mock data for recently played');
//       setRecentlyPlayed([]);
//       return { items: [], total: 0 };
//     }

//     setLoading(true);
//     // CHANGE: Use '/' instead of '/recent'
//     const response = await axios.get(`${API_BASE}/recent`, {
//       headers,
//       params: { limit, type } // Remove 'page' if backend doesn't use it
//     });

//     // CHANGE: Access correct response property
//     setRecentlyPlayed(response.data.recently_played || []);
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching recently played:', error);
//     setError(error.message);
//     setRecentlyPlayed([]);
//     return { items: [], total: 0 };
//   } finally {
//     setLoading(false);
//   }
// };

// const fetchResumableItems = async () => {
//   try {
//     const headers = getAuthHeaders();
//     if (!headers.Authorization) {
//       console.log('No authentication, using empty resumable items');
//       setResumableItems([]);
//       return { items: [] };
//     }

//     // CHANGE: Use '/resume' instead of '/resumable'
//     const response = await axios.get(`${API_BASE}/resume`, {
//       headers
//     });

//     // CHANGE: Access correct response property
//     setResumableItems(response.data.resume_items || []);
//     return response.data;
//   } catch (error) {
//     console.error('Error fetching resumable items:', error);
//     setResumableItems([]);
//     return { items: [] };
//   }
// };


const fetchRecentlyPlayed = async (limit = 10, type = 'all') => {
  try {
    const headers = getAuthHeaders();
    
    // ✅ CORRECT: Use the helper function
    const url = buildUrl(API_CONFIG.ENDPOINTS.RECENT(), { limit, type });
    
    const response = await axios.get(url, { headers });
    
    if (response.data.success) {
      setRecentlyPlayed(response.data.recently_played || []);
      return response.data;
    } else {
      // Use mock data
      const mockData = getMockRecentlyPlayed();
      setRecentlyPlayed(mockData);
      return { recently_played: mockData, count: mockData.length, success: true };
    }
  } catch (error) {
    console.error('Error fetching recently played:', error);
    // Use mock data on error
    const mockData = getMockRecentlyPlayed();
    setRecentlyPlayed(mockData);
    return { recently_played: mockData, count: mockData.length, success: true };
  } finally {
    setLoading(false);
  }
};

const fetchResumableItems = async () => {
  try {
    const headers = getAuthHeaders();
    
    // ✅ CORRECT: Use the helper function
    const url = buildUrl(API_CONFIG.ENDPOINTS.RESUME());
    
    const response = await axios.get(url, { headers });
    
    if (response.data.success) {
      setResumableItems(response.data.resume_items || []);
      return response.data;
    } else {
      // Use mock data
      const mockData = getMockResumeData();
      setResumableItems(mockData);
      return { resume_items: mockData, count: mockData.length, success: true };
    }
  } catch (error) {
    console.error('Error fetching resumable items:', error);
    // Use mock data on error
    const mockData = getMockResumeData();
    setResumableItems(mockData);
    return { resume_items: mockData, count: mockData.length, success: true };
  }
};

const fetchContinueListening = async () => {
  try {
    const headers = getAuthHeaders();
    if (!headers.Authorization) {
      console.log('No authentication, using empty continue listening');
      setContinueListening([]);
      return { items: [] };
    }

    // CHANGE: Use same '/resume' endpoint
    const response = await axios.get(`${API_BASE}/resume`, {
      headers
    });

    setContinueListening(response.data.resume_items || []);
    return response.data;
  } catch (error) {
    console.error('Error fetching continue listening:', error);
    setContinueListening([]);
    return { items: [] };
  }
};

// const fetchContinueListening = async () => {
//     try {
//         const headers = getAuthHeaders();
//         if (!headers.Authorization) {
//             setContinueListening([]);
//             return { items: [] };
//         }

//         const response = await axios.get(`${API_BASE}/resume`, { // Use same endpoint
//             headers
//         });

//         setContinueListening(response.data.resume_items || []);
//         return response.data;
//     } catch (error) {
//         console.error('Error fetching continue listening:', error);
//         setContinueListening([]);
//         return { items: [] };
//     }
// };

  // old
  // Fetch recently played items
  // const fetchRecentlyPlayed = async (limit = 20) => {
  //   try {
  //     setLoading(true);
  //     setError(null);
      
  //     const token = localStorage.getItem('token');
  //     if (!token) {
  //       setError('Not logged in');
  //       return;
  //     }

  //     const response = await fetch(`${API_BASE}/recently-played?limit=${limit}`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`,
  //         'Content-Type': 'application/json'
  //       }
  //     });

  //     if (!response.ok) {
  //       throw new Error('Failed to fetch recently played');
  //     }

  //     const data = await response.json();
  //     setRecentItems(data.recent_items || []);
      
  //   } catch (err) {
  //     console.error('Error fetching recently played:', err);
  //     setError(err.message);
  //     // Fallback to localStorage cache
  //     const cached = localStorage.getItem('recently_played_cache');
  //     if (cached) {
  //       setRecentItems(JSON.parse(cached));
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // // Fetch continue listening items
  // const fetchContinueListening = async (limit = 10) => {
  //   try {
  //     const token = localStorage.getItem('token');
  //     if (!token) return;

  //     const response = await fetch(`${API_BASE}/continue-listening?limit=${limit}`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`,
  //         'Content-Type': 'application/json'
  //       }
  //     });

  //     if (response.ok) {
  //       const data = await response.json();
  //       setContinueListening(data.items || []);
  //     }
  //   } catch (err) {
  //     console.error('Error fetching continue listening:', err);
  //   }
  // };

  // Record playback progress
  const recordPlayback = async (itemId, itemType, progress, totalDuration) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      await fetch(`${API_BASE}/record-playback`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          item_id: itemId,
          item_type: itemType,
          progress: Math.floor(progress),
          total_duration: Math.floor(totalDuration)
        })
      });

      // Update local cache
      const cacheKey = `${itemType}_${itemId}`;
      const cache = {
        progress: Math.floor(progress),
        totalDuration: Math.floor(totalDuration),
        timestamp: Date.now()
      };
      localStorage.setItem(cacheKey, JSON.stringify(cache));

      // Refresh lists
      fetchRecentlyPlayed();
      fetchContinueListening();

    } catch (err) {
      console.error('Error recording playback:', err);
    }
  };

  // Get resume position
  const getResumePosition = async (itemId, itemType) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return { canResume: false, position: 0 };

      // Check local cache first
      const cacheKey = `${itemType}_${itemId}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const cacheData = JSON.parse(cached);
        const cacheAge = Date.now() - cacheData.timestamp;
        
        // Use cache if less than 1 hour old
        if (cacheAge < 3600000) {
          return {
            canResume: cacheData.progress > 10 && 
                      (cacheData.progress / cacheData.totalDuration) < 0.95,
            position: cacheData.progress,
            totalDuration: cacheData.totalDuration
          };
        }
      }

      // Fetch from server
      const response = await fetch(`${API_BASE}/resume/${itemType}/${itemId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        return {
          canResume: data.can_resume,
          position: data.resume_position,
          totalDuration: data.total_duration,
          progressPercentage: data.progress_percentage
        };
      }
    } catch (err) {
      console.error('Error getting resume position:', err);
    }

    return { canResume: false, position: 0 };
  };

  // Clear recent history
  const clearRecentHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      await fetch(`${API_BASE}/clear-recent`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      setRecentItems([]);
      setContinueListening([]);
      localStorage.removeItem('recently_played_cache');
      
    } catch (err) {
      console.error('Error clearing history:', err);
    }
  };

  // useEffect(() => {
  //   fetchRecentlyPlayed();
  //   fetchContinueListening();
    
  //   // Poll for updates every 30 seconds
  //   const interval = setInterval(() => {
  //     fetchRecentlyPlayed();
  //     fetchContinueListening();
  //   }, 30000);
    
  //   return () => clearInterval(interval);
  // }, []);

  // Cache recently played items in localStorage
  

  
  useEffect(() => {
    if (recentItems.length > 0) {
      localStorage.setItem('recently_played_cache', JSON.stringify(recentItems));
    }
  }, [recentItems]);

  return (
    <RecentlyPlayedContext.Provider
      value={{
        recentItems,
        continueListening,
        loading,
        error,
        fetchRecentlyPlayed,
        fetchContinueListening,
        recordPlayback,
        getResumePosition,
        clearRecentHistory
      }}
    >
      {children}
    </RecentlyPlayedContext.Provider>
  );
};