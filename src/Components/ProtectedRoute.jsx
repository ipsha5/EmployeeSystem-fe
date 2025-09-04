import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  // Check if user is authenticated
  const isAuthenticated = () => {
    // Check if user data exists in localStorage or sessionStorage
    return localStorage.getItem('user') || sessionStorage.getItem('user');
  };

  // If not authenticated, redirect to login
  // If authenticated, render the child routes/components (Outlet)
  return isAuthenticated() ? <Outlet /> : <Navigate to="/login" />;
};

export default ProtectedRoute; 