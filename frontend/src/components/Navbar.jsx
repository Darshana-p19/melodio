// import React from 'react';
// import { Link, useNavigate } from 'react-router-dom';

// const Navbar = () => {
//   const navigate = useNavigate();
//   const isAuthenticated = localStorage.getItem('token');

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     navigate('/login');
//   };

//   return (
//     <nav className="glass-effect sticky top-0 z-50 px-6 py-4">
//       <div className="flex items-center justify-between">
//         <div className="flex items-center space-x-8">
//           <Link to="/" className="flex items-center space-x-2">
//             <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
//               <span className="text-white">♪</span>
//             </div>
//             <span className="text-xl font-bold text-white">Melodio</span>
//           </Link>


//         </div>

//         <div className="flex items-center space-x-4">
//           {isAuthenticated ? (
//             <>
//               <div className="hidden md:flex items-center space-x-6">
//                 <Link to="/" className="text-light hover:text-white transition">
//                   Home
//                 </Link>
//                 <Link to="/browse" className="text-light hover:text-white transition">
//                   Browse
//                 </Link>
//                 <Link to="/library" className="text-light hover:text-white transition">
//                   Library
//                 </Link>
//                 <Link to="/visualizer" className="text-light hover:text-white transition">
//                   Visualizer
//                 </Link>
//               </div>
//               <div className="flex items-center space-x-2 bg-light-dark rounded-full px-4 py-2">
//                 <span className="text-white">User</span>
//               </div>
//               <button
//                 onClick={handleLogout}
//                 className="btn-secondary text-white"
//               >
//                 Logout
//               </button>
//             </>
//           ) : (
//             <>
//               <Link to="/login" className="text-light hover:text-white transition">
//                 Login
//               </Link>
//               <Link to="/register" className="btn-primary">
//                 Sign Up
//               </Link>
//             </>
//           )}
//         </div>
//       </div>
//     </nav>
//   );
// };

// export default Navbar;


import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Music } from 'lucide-react';
import SearchBar from '../components/SearchBar';

const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav className="glass-effect sticky top-0 z-50 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-8">
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white">♪</span>
            </div>
            <span className="text-xl font-bold text-white">Melodio</span>
          </Link>
        </div>

        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              <div className="hidden md:flex items-center space-x-6">
                <Link to="/" className="text-light hover:text-white transition">
                  Home
                </Link>
                <Link
                  to="/waveform-demo"
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition"
                >
                  <Music className="w-5 h-5" />
                  <span>Waveform Demo</span>
                </Link>
                <Link to="/playlists" className="text-light hover:text-white transition">
                  Playlists
                </Link>
                <div className="hidden lg:block flex-1 max-w-2xl mx-8">
                  <SearchBar />
                </div>
              </div>
              <div className="flex items-center space-x-2 bg-light-dark rounded-full px-4 py-2">
                <span className="text-white">User</span>
              </div>
              <button
                onClick={handleLogout}
                className="btn-secondary text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-light hover:text-white transition">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;