import PropTypes from 'prop-types';
import { Outlet } from 'react-router-dom';
import TopNav from './TopNav';

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-violet-300/30">
      <TopNav />
      <main>{children ?? <Outlet />}</main>
    </div>
  );
}

AppShell.propTypes = {
  children: PropTypes.node,
};
