import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, LayoutDashboard, UploadCloud, X, Wallet } from 'lucide-react';

export default function Sidebar({ isOpen, setIsOpen, userRole }) {
  // Base items everyone sees
  const navItems = [
    { path: '/', icon: Home, label: 'Home Feed' },
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  ];

  // Only add creator tools if the user is NOT an admin
  if (userRole !== 'admin') {
    navItems.push(
      { path: '/upload', icon: UploadCloud, label: 'Upload Work' },
      { path: '/wallet', icon: Wallet, label: 'My Wallet' }
    );
  }

  return (
    <>
      {/* Universal Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
         className={`
          fixed inset-y-0 left-0 z-50 flex flex-col w-64
          bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-r border-slate-100 dark:border-slate-800
          shadow-[4px_0_24px_rgba(0,0,0,0.02)] dark:shadow-none
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-violet-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-lg">A</span>
            </div>
            <span className="text-lg font-black bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
              Artist Home
            </span>
          </div>
          <button
             onClick={() => setIsOpen(false)}
             className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                 className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all duration-300 group
                  ${isActive
                     ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm dark:shadow-none"
                     : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  }
                `}
              >
                <Icon
                   size={20}
                   className="transition-colors group-hover:text-indigo-500 dark:group-hover:text-indigo-400"
                 />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
        
        {/* Footer Area */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 text-center">
             2026 Artist Home
          </p>
        </div>
      </aside>
    </>
  );
}