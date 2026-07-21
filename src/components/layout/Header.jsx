import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../lib/utils';
import { Search, User, Menu, LogOut, Settings, Wallet } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Header({ toggleSidebar, userRole, setUserRole, onLogout }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full px-6 py-4">
      <div className={cn(
        "max-w-7xl mx-auto flex items-center justify-between px-6 py-3",
        // Main Header Container
        "bg-slate-50/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-3xl border-[3px] border-white/90 dark:border-slate-800",
        "shadow-[10px_10px_20px_rgba(148,163,184,0.1),-8px_-8px_20px_rgba(255,255,255,0.95)] dark:shadow-none transition-colors duration-300"
      )}>
        {/* Branding & Menu Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSidebar}
            // Menu Button
            className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 shadow-sm dark:shadow-none hover:scale-105 active:scale-95 transition-all"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-xl">A</span>
            </div>
            {/* Brand Text */}
            <span className="text-xl font-black bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent hidden sm:block transition-all duration-300">
              Artist Home
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-8 hidden md:block">
          <div className={cn(
            "relative flex items-center group",
            // Search Bar Wrapper
            "bg-slate-100 dark:bg-slate-800/50 rounded-2xl shadow-inner dark:shadow-none border-2 border-white/50 dark:border-slate-700 transition-all duration-300",
            "focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:shadow-md dark:focus-within:border-slate-600"
          )}>
            <Search className="absolute left-4 text-slate-400 dark:text-slate-500 group-focus-within:text-blue-500 dark:group-focus-within:text-blue-400 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search artists, stories, or art... (Press Enter)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="w-full bg-transparent py-2.5 pl-12 pr-4 outline-none text-slate-600 dark:text-slate-200 font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={cn(
              "w-11 h-11 rounded-2xl flex items-center justify-center",
              // Profile Button
              "bg-slate-50 dark:bg-slate-800 border-2 border-white dark:border-slate-700 text-slate-500 dark:text-slate-400 transition-all duration-200",
              "shadow-[4px_4px_10px_rgba(148,163,184,0.2),-4px_-4px_10px_rgba(255,255,255,0.8)] dark:shadow-none",
              "hover:scale-105 active:scale-95",
              // Profile Button Active State
              isProfileOpen && "shadow-inner scale-95 border-slate-200 dark:border-slate-600 dark:bg-slate-700"
            )}
          >
            <User size={20} />
          </button>

          {isProfileOpen && (
            // Dropdown Menu Container
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl dark:shadow-2xl border border-slate-100 dark:border-slate-700 py-2 z-50 transition-colors duration-300">
              {/* Dropdown Links */}
              <Link to="/profile" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                <User size={16} />
                My Profile
              </Link>

              {/* Conditionally hide Wallet for admins */}
              {userRole !== 'admin' && (
                <Link to="/wallet" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <Wallet size={16} />
                  My Wallet
                </Link>
              )}

              <Link to="/settings" onClick={() => setIsProfileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <Settings size={16} />
                Settings
              </Link>

              {/* Divider */}
              <div className="h-px bg-slate-100 dark:bg-slate-700 my-1"></div>

              {/* Logout Button */}
              <button onClick={() => { setIsProfileOpen(false); onLogout(); }} className="w-full flex items-center gap-2 text-left px-4 py-2.5 text-sm font-bold text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}