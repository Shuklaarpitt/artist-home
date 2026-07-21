import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layout Components
import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';

// Feature Pages
import AuthPage from './features/auth/pages/AuthPage';
import VerifyEmail from './features/auth/pages/VerifyEmail';
import FreshPressGrid from './features/home-feed/components/FreshPressGrid';
import CreatorDashboard from './features/dashboard/pages/CreatorDashboardPage';
import AdminDashboard from './features/dashboard/pages/AdminDashboardPage';
import UploadPage from './features/upload/pages/UploadPage';
import ContentPage from './features/content-view/pages/ContentPage';
import TipDashboard from './features/dashboard/pages/TipDashboardPage';
import WalletPage from './features/dashboard/pages/WalletPage';
import CreatorProfilePage from './features/profile/pages/CreatorProfilePage';
import ProfileSettings from './features/profile/pages/ProfileSettings';
import SettingsPage from './features/settings/pages/SettingsPage';
import SearchPage from './features/home-feed/pages/SearchPage';
import SeriesPage from './features/content-view/pages/SeriesPage';

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);

  // Master authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true); // Prevents flicker on reload

  // 1. The Token Engine: Extracts role dynamically from PHP JWT
  const syncAuth = () => {
    const token = localStorage.getItem('artist_auth_token');
    if (token) {
      try {
        // Split JWT and decode payload (middle section)
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const decoded = JSON.parse(jsonPayload);
        setUserRole(decoded.role || 'creator'); 
        setIsAuthenticated(true);
      } catch (e) {
        console.error('Failed to parse token', e);
        localStorage.removeItem('artist_auth_token');
        setIsAuthenticated(false);
        setUserRole(null);
      }
    } else {
      setIsAuthenticated(false);
      setUserRole(null);
    }
    setIsCheckingAuth(false);
  };

  // 2. Run on initial load
  useEffect(() => {
    syncAuth();
  }, []);

  // 3. Login/Logout Handlers
  const handleLogin = () => {
    syncAuth(); 
  };

  const handleLogout = () => {
    localStorage.removeItem('artist_auth_token'); 
    syncAuth(); 
  };

  if (isCheckingAuth) {
    return <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-500 font-bold transition-colors">Loading Studio...</div>;
  }

  // --- THE GATEKEEPER BYPASS ---
  // Look at the raw URL before React Router kicks in
  const isVerifyRoute = window.location.pathname.startsWith('/verify');

  // If the user is NOT authenticated...
  if (!isAuthenticated) {
    // ...and they ARE trying to verify their email, render an isolated public route
    if (isVerifyRoute) {
      return (
        <Router>
          <Routes>
            <Route path="/verify" element={<VerifyEmail />} />
          </Routes>
        </Router>
      );
    }

    // ...otherwise, block them and show the login page
    return (
      <div className="font-sans">
        <AuthPage onLogin={handleLogin} />
      </div>
    );
  }

  // --- MAIN APPLICATION SHELL (Authenticated Users Only) ---
  return (
    <Router>
      <div className="flex h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans">
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} userRole={userRole} />

        <div className="flex-1 flex flex-col min-w-0">
          <Header
            toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            userRole={userRole}
            setUserRole={setUserRole}
            onLogout={handleLogout} 
          />

          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            <Routes>
              <Route path="/" element={<FreshPressGrid />} />
              <Route path="/verify" element={<VerifyEmail />} />
              
              {/* DYNAMIC DASHBOARD ROUTE */}
              <Route 
                path="/dashboard" 
                element={userRole === 'admin' ? <AdminDashboard /> : <CreatorDashboard />} 
              />
              
              <Route path="/tips" element={<TipDashboard />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/content/:id" element={<ContentPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/creator/:id" element={<CreatorProfilePage />} />
              <Route path="/profile" element={<ProfileSettings />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/series/:id" element={<SeriesPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}