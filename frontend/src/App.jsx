// import React from 'react'
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
// import { AuthProvider } from './context/AuthContext'
// import { PlayerProvider } from './context/PlayerContext'
// import Navbar from './components/Navbar'
// import Player from './components/Player'
// import Home from './pages/Home'
// import Browse from './pages/Browse'
// import Library from './pages/Library'
// import Login from './pages/Login'
// import Register from './pages/Register'
// import MediaVisualizer from './components/visualization/MediaVisualizer'  // Add this

// function App() {
//   return (
//     <AuthProvider>
//       <PlayerProvider>
//         <Router>
//           <div className="min-h-screen bg-dark flex flex-col">
//             <Navbar />
//             <main className="flex-1 pb-24">
//               <Routes>
//                 <Route path="/" element={<Home />} />
//                 <Route path="/browse" element={<Browse />} />
//                 <Route path="/library" element={<Library />} />
//                 <Route path="/login" element={<Login />} />
//                 <Route path="/register" element={<Register />} />
//                 <Route path="/visualizer" element={<MediaVisualizer />} />  {/* Add this route */}
//               </Routes>
//             </main>
//             <Player />
//           </div>
//         </Router>
//       </PlayerProvider>
//     </AuthProvider>
//   )
// }

// export default App

import React from 'react'
import { BrowserRouter as Router, Routes, Route, useParams,Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PlayerProvider } from './context/PlayerContext'
import { RecentlyPlayedProvider } from './context/RecentlyPlayedContext'

import Navbar from './components/Navbar'
import Player from './components/Player'
import Home from './pages/Home'
import Browse from './pages/Browse'
import Library from './pages/Library'
import Login from './pages/Login'
import Register from './pages/Register'
import MusicPlayer from './components/MusicPlayer'
import WaveformDemo from './pages/WaveformDemo' 
import Playlists from './pages/Playlists'
import PlaylistDetail from './pages/PlaylistDetail'
import AdminUploadPanel from './components/admin/AdminUploadPanel'
import AdminLogin from './components/admin/AdminLogin'
import ProtectedRoute from './components/admin/ProtectedRoute'
import SearchPage from './pages/SearchPage'
import RecentlyPlayedPage from './pages/RecentlyPlayedPage'

// const ProtectedRoute = ({ children }) => {
//   const token = localStorage.getItem('access_token');
//   const isAdmin = localStorage.getItem('is_admin') === 'true';
  
//   if (!token || !isAdmin) {
//     return <Navigate to="/admin/login" />;
//   }
  
//   return children;
// };

// const ProtectedRoute = ({ children }) => {
//   const token = localStorage.getItem('access_token');
  
//   if (!token) {
//     return <Navigate to="/admin/login" />;
//   }
  
//   return children;
// };

function App() {
  return (
    <AuthProvider>
      <RecentlyPlayedProvider>
      <PlayerProvider>
        <Router>
          <div className="min-h-screen bg-dark flex flex-col">
            <Navbar />
            <main className="flex-1 pb-24">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/browse" element={<Browse />} />
                <Route path="/library" element={<Library />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/playlists" element={<Playlists />} />
                <Route path="/playlist/:id" element={<PlaylistDetail />} />
                <Route path="/waveform-demo" element={<WaveformDemo />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route 
                  path="/admin/upload" 
                  element={
                    <ProtectedRoute>
                      <AdminUploadPanel />
                    </ProtectedRoute>
                  } 
                />
                 <Route path="/history" element={<RecentlyPlayedPage />} /> 
                <Route path="/admin" element={<Navigate to="/admin/upload" />} />
              </Routes>
            </main>
            <Player />
          </div>
        </Router>
      </PlayerProvider>
      </RecentlyPlayedProvider>
    </AuthProvider>
  )
}

const MusicPlayerWrapper = () => {
  const { trackId } = useParams();
  return <MusicPlayer trackId={trackId} />;
}

export default App