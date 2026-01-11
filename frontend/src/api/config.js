// // src/api/config.js
// export const API_CONFIG = {
//   BASE_URL: 'http://localhost:5000/api',
  
//   ENDPOINTS: {
//     // Recent endpoints
//     RECENT: () => '/recent/',
//     RESUME: () => '/recent/resume',
    
//     // Music endpoints
//     MUSIC_TRACKS: () => '/music/direct/tracks',
    
//     // Podcast endpoints
//     PODCAST_DIRECT: () => '/podcast/direct/',
    
//     // Search endpoints
//     SEARCH_RECENT: () => '/search/recent',
//     SEARCH_TRENDING: () => '/search/trending'
//   },
  
//   getFullUrl: (endpoint) => {
//     return `${API_CONFIG.BASE_URL}${endpoint}`;
//   }
// };

// // Helper to ensure URLs are correctly formatted
// export const buildUrl = (endpoint, params = {}) => {
//   let url = API_CONFIG.getFullUrl(endpoint);
  
//   // Add query params if any
//   if (Object.keys(params).length > 0) {
//     const queryString = new URLSearchParams(params).toString();
//     url += (url.includes('?') ? '&' : '?') + queryString;
//   }
  
//   console.log('🔗 Built URL:', url);
//   return url;
// };

export const API_CONFIG = {
  BASE_URL: 'http://localhost:5000/api',
  
  ENDPOINTS: {
    // Recent endpoints
    RECENT: (limit = 10, type = 'all') => `/recent/?limit=${limit}&type=${type}`,
    RESUME: () => '/recent/resume',
    RECENT_TRACK: (trackId) => `/recent/track/${trackId}`,
    RECENT_EPISODE: (episodeId) => `/recent/episode/${episodeId}`,
    CLEAR_RECENT: () => '/recent/clear',
    
    // Music endpoints
    MUSIC_TRACKS: () => '/music/direct/tracks',
    MUSIC_TRACK: (id) => `/music/direct/tracks/${id}`,
    
    // Podcast endpoints
    PODCASTS: () => '/podcast/direct/',
    PODCAST: (id) => `/podcast/direct/${id}`,
    
    // Auth endpoints
    LOGIN: () => '/auth/login',
    REGISTER: () => '/auth/register',
    REFRESH: () => '/auth/refresh',
    
    // Search endpoints
    SEARCH: (query) => `/search/recent?q=${query}`,
    TRENDING: () => '/search/trending',
    SUGGESTIONS: (query) => `/search/suggestions?q=${query}`
  },
  
  // Default request configuration
  DEFAULT_CONFIG: {
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 15000 // 10 seconds
  }
};

// Helper function to build URLs
export const buildUrl = (endpoint, params = {}) => {
  let url = `${API_CONFIG.BASE_URL}${endpoint}`;
  
  // Handle query parameters
  if (Object.keys(params).length > 0) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value);
      }
    });
    url += (url.includes('?') ? '&' : '?') + queryParams.toString();
  }
  
  return url;
};

// Helper function to get auth headers
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  
  if (!token) {
    console.warn('No authentication token found');
    return API_CONFIG.DEFAULT_CONFIG.headers;
  }
  
  return {
    ...API_CONFIG.DEFAULT_CONFIG.headers,
    'Authorization': `Bearer ${token}`
  };
};

// Debounce function to prevent rapid API calls
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};