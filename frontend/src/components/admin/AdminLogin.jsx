import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('admin@example.com'); // Set default here
  const [password, setPassword] = useState('admin123'); // Set default here
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Attempting login with:', { email, password });
      
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('Login response:', { status: response.status, data });

      if (response.ok && data.access_token) {
        // Store token
        localStorage.setItem('access_token', data.access_token);
        
        // Check if user is admin
        const isAdmin = 
          data.is_admin ||                          
          data.user?.is_admin ||                    
          (data.user && data.user.is_admin) ||      
          false;
        
        console.log('Is admin check:', { 
          direct: data.is_admin,
          nested: data.user?.is_admin,
          result: isAdmin 
        });
        
        if (isAdmin) {
          localStorage.setItem('is_admin', 'true');
          localStorage.setItem('user_email', email);
          navigate('/admin/upload');
        } else {
          setError('You do not have admin privileges');
          localStorage.removeItem('access_token');
        }
      } else {
        const errorMsg = data.error || data.message || 'Login failed';
        setError(errorMsg);
        console.error('Login failed:', errorMsg);
      }
    } catch (err) {
      console.error('Network error:', err);
      setError('Network error. Please check if the backend server is running on http://localhost:5000');
    } finally {
      setLoading(false);
    }
  };

  // Direct login bypass for testing
  const handleTestLogin = () => {
    console.log('Using test login bypass');
    localStorage.setItem('access_token', 'test-token-bypass');
    localStorage.setItem('is_admin', 'true');
    localStorage.setItem('user_email', 'admin@example.com');
    navigate('/admin/upload');
  };

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-gray-900 rounded-2xl shadow-xl p-8 border border-gray-800">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-900 rounded-full mb-4">
              <Lock className="w-8 h-8 text-blue-400" />
            </div>
            <h1 className="text-3xl font-bold text-white">Admin Login</h1>
            <p className="text-gray-400 mt-2">Enter your credentials to access the admin panel</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-900 border border-red-700 rounded-lg">
              <p className="text-red-300 font-semibold">Error: {error}</p>
              <p className="text-red-400 text-sm mt-1">
                Check browser console (F12) for details
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
                  placeholder="admin@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-blue-900 transition"
              >
                {loading ? 'Logging in...' : 'Login to Admin Panel'}
              </button>
              
              {/* Test bypass button - remove in production */}
              <button
                type="button"
                onClick={handleTestLogin}
                className="w-full py-2 bg-green-700 text-white text-sm font-semibold rounded-lg hover:bg-green-600 transition"
              >
                Test Bypass (Development Only)
              </button>
            </div>
          </form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-500">
              This panel is for authorized administrators only.
            </p>
            <p className="text-xs text-gray-600">
              Backend URL: http://localhost:5000
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;