import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem('access_token');
  
  // For regular protected routes (just need login)
  if (!adminOnly && !token) {
    return <Navigate to="/login" />;
  }
  
  // For admin-only routes
  if (adminOnly) {
    const isAdmin = localStorage.getItem('is_admin') === 'true';
    if (!token || !isAdmin) {
      return <Navigate to="/admin/login" />;
    }
  }
  
  return children;
};

export default ProtectedRoute;