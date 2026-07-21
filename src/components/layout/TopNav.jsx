import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import { Home, LayoutDashboard, Shield, Upload } from 'lucide-react';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/admin', label: 'Admin', icon: Shield },
];

export default function TopNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-slate-50/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="group flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500 text-lg font-black text-white shadow-[0_6px_16px_rgba(139,92,246,0.4)] transition-transform group-hover:scale-[1.05]">
            AH
          </span>
          <span className="hidden text-xl font-black text-slate-800 sm:block">Artist Home</span>
        </NavLink>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-sm font-black transition-all duration-300 sm:px-4',
                  'hover:scale-[1.02]',
                  isActive
                    ? 'bg-violet-500 text-white shadow-[0_4px_14px_rgba(139,92,246,0.4)]'
                    : 'text-slate-500 hover:bg-white/70 hover:text-violet-600',
                )
              }
            >
              <Icon size={16} />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}

TopNav.propTypes = {};
