import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, NavLink, useLocation } from 'react-router-dom';
import './dashboard.css';

const DashboardLayout = () => {
  const [user, setUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const location = useLocation();
  
  useEffect(() => {
    // Check if user is logged in
    const checkAuth = async () => {
      try {
        // First try to get user from local/session storage
        const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
        
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        } else {
          // No user in storage, redirect to login
          throw new Error('No user found in storage');
        }
      } catch (err) {
        console.error('Authentication check failed:', err);
        // If auth check fails, redirect to login
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, [navigate]);
  
  const handleLogout = () => {
    // Clear storage
    localStorage.removeItem('user');
    sessionStorage.removeItem('user');
    
    // Redirect to login
    navigate('/login');
  };

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  // Determine active tab based on current path
  const getActiveTab = (path) => {
    if (path === '/dashboard') return 'dashboard';
    if (path.includes('/employees')) return 'employees';
    if (path.includes('/departments')) return 'departments';
    if (path.includes('/categories')) return 'categories';
    if (path.includes('/settings')) return 'settings';
    if (path.includes('/admins')) return 'admins';
    return 'dashboard';
  };
  
  const activeTab = getActiveTab(location.pathname);

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`dashboard-container ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h3 className="brand">
            <span className="icon">👥</span>
            <span className="text">EMS</span>
          </h3>
          <button className="toggle-btn" onClick={toggleSidebar}>
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <div className="sidebar-menu">
          <ul>
            <li className={activeTab === 'dashboard' ? 'active' : ''}>
              <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">📊</span>
                <span className="text">Dashboard</span>
              </NavLink>
            </li>
            <li className={activeTab === 'employees' ? 'active' : ''}>
              <NavLink to="/dashboard/employees" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">👤</span>
                <span className="text">Employees</span>
              </NavLink>
            </li>
            <li className={activeTab === 'departments' ? 'active' : ''}>
              <NavLink to="/dashboard/departments" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">🏢</span>
                <span className="text">Departments</span>
              </NavLink>
            </li>
            <li className={activeTab === 'categories' ? 'active' : ''}>
              <NavLink to="/dashboard/categories" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">🗂️</span>
                <span className="text">Categories</span>
              </NavLink>
            </li>
            <li className={activeTab === 'admins' ? 'active' : ''}>
              <NavLink to="/dashboard/admins" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">👨‍💼</span>
                <span className="text">Admins</span>
              </NavLink>
            </li>
            <li className={activeTab === 'settings' ? 'active' : ''}>
              <NavLink to="/dashboard/settings" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">⚙️</span>
                <span className="text">Settings</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="toggle-btn-mobile" onClick={toggleSidebar}>
            ☰
          </div>
          <div className="search-wrapper">
            <span className="icon">🔍</span>
            <input 
              type="text" 
              placeholder="Search..."
            />
          </div>
          <div className="user-info">
            {user && (
              <>
                <span className="text">Welcome, <strong>{user.name || user.email}</strong></span>
                <span className="role-badge">{user.role}</span>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            )}
          </div>
        </header>

        {/* Outlet for nested routes */}
        <main>
          <Outlet context={{ user }} />
        </main>

        {/* Footer */}
        <footer>
          <p>&copy; 2023 Employee Management System</p>
        </footer>
      </div>
    </div>
  );
};

export default DashboardLayout; 