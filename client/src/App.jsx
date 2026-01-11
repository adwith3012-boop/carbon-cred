import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null; // Or a spinner
  return user ? children : <Navigate to="/login" />;
};

function AppContent() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper to check active route
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <div className="app-container">
      {/* Navbar Removed as requested */}

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2024 CarbonCred Analysis AI. All rights reserved.</p>
        </div>
      </footer>

      <style>{`
                .navbar {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    padding: 24px 0;
                    z-index: 1000;
                    transition: all 0.3s ease;
                }
                .navbar.scrolled {
                    background: rgba(5, 5, 5, 0.9);
                    backdrop-filter: blur(10px);
                    padding: 16px 0;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                }
                .nav-content {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .logo {
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: white;
                }
                .accent {
                    color: #fff;
                    opacity: 0.8;
                }
                .nav-links {
                    display: flex;
                    gap: 32px;
                    align-items: center;
                }
                .nav-links a {
                    color: #888;
                    font-weight: 500;
                    font-size: 0.9rem;
                }
                .nav-links a:hover, .nav-links a.active {
                    color: white;
                }
                .btn-login {
                    background: white;
                    color: black !important;
                    padding: 8px 24px;
                    border-radius: 4px;
                    font-weight: 600;
                }
                .btn-login:hover {
                    opacity: 0.9;
                }
                .user-menu {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }
                .user-name {
                    color: white;
                    font-size: 0.9rem;
                }
                .btn-logout {
                    background: transparent;
                    border: 1px solid #333;
                    color: #888;
                    padding: 6px 12px;
                    border-radius: 4px;
                    font-size: 0.85rem;
                }
                .btn-logout:hover {
                    color: white;
                    border-color: white;
                }
                main {
                    padding-top: 0; /* Let pages control their own padding */
                    min-height: 100vh;
                }
                .footer {
                    padding: 48px 0;
                    text-align: center;
                    color: #444;
                    font-size: 0.8rem;
                    border-top: 1px solid #111;
                    /* Ensure footer is pushed down or hidden on dashboard if needed */
                }
            `}</style>
    </div>
  );
}

// Main App Container with Routing
import { Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<AppContent />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
