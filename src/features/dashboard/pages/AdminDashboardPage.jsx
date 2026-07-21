import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, AlertTriangle, UserCheck, Layers, Check, Trash2, 
  Users, Activity, DollarSign, Ban, Shield 
} from 'lucide-react';
import { apiClient } from '../../../lib/api/client';
import TipDashboardPage from './TipDashboardPage'; // Reusing your financial ledger

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('moderation');
  
  // Real-world state management
  const [stats, setStats] = useState({ users: 0, content: 0, reports: 0, revenue: 0 });
  const [queue, setQueue] = useState([]);
  const [users, setUsers] = useState([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Live Data Fetching
  useEffect(() => {
    const fetchAdminData = async () => {
      setIsLoading(true);
      try {
        const statsRes = await apiClient.get('/admin.php?action=stats');
        const queueRes = await apiClient.get('/admin.php?action=queue');
        const usersRes = await apiClient.get('/admin.php?action=users');
        
        setStats(statsRes);
        setQueue(queueRes);
        setUsers(usersRes);
      } catch (err) {
        setError('Failed to load admin data. Ensure you have admin clearance and server is running.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  // 2. Live Content Moderation
  const handleModerate = async (id, action) => {
    try {
      await apiClient.post('/admin.php?action=moderate', { id, action });
      
      // UI Update 1: Remove the specific report from the queue list
      setQueue(prevQueue => prevQueue.filter(item => item.report_id !== id));
      
      // UI Update 2: Instantly update the stat cards
      setStats(prevStats => ({
        ...prevStats,
        // Always reduce pending reports by 1
        reports: Math.max(0, prevStats.reports - 1), 
        // If we deleted the content, reduce live assets by 1 as well
        content: action === 'delete' ? Math.max(0, prevStats.content - 1) : prevStats.content
      }));

    } catch (err) {
      alert("Failed to process moderation action.");
    }
  };

  // 3. Live User Suspension
  const handleUserAction = async (id, action) => {
    try {
      await apiClient.post('/admin.php?action=user-action', { id, action });
      // UI Update: Toggle the user's status dot instantly
      setUsers(users.map(u => {
        if (u.id === id) {
          if (action === 'suspend') return { ...u, status: 'suspended' };
          if (action === 'activate') return { ...u, status: 'active' };
        }
        return u;
      }));
    } catch (err) {
      alert("Failed to update user status.");
    }
  };

  if (isLoading) return <div className="p-12 text-center text-slate-500 font-bold animate-pulse">Establishing secure connection to Admin Console...</div>;

  return (
    <div className="space-y-8 p-4 md:p-6 max-w-7xl mx-auto transition-colors duration-300">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 px-3 py-1 rounded-full w-fit text-xs tracking-wider uppercase mb-3 shadow-sm dark:shadow-none transition-colors">
          <ShieldCheck className="w-4 h-4" />
          <span>System Authority Level: Admin</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight transition-colors">Command Center</h1>
      </div>

      {/* Real-time Stat Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Total Users', value: stats.users, icon: Users, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10' },
          { label: 'Live Assets', value: stats.content, icon: Layers, color: 'text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10' },
          { label: 'Pending Queue', value: stats.reports, icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' },
          { label: 'Tip Volume', value: `₹${stats.revenue}`, icon: DollarSign, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 md:p-6 rounded-[2rem] shadow-sm dark:shadow-none flex flex-col justify-between transition-colors duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl shadow-inner dark:shadow-none transition-colors ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <span className="text-3xl font-black text-slate-800 dark:text-white block transition-colors">{stat.value}</span>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1 block transition-colors">{stat.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        {[
          { id: 'moderation', label: 'Moderation Queue', icon: AlertTriangle },
          { id: 'users', label: 'User Management', icon: Users },
          { id: 'financials', label: 'Platform Financials', icon: Activity }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-t-2xl font-bold text-sm transition-all whitespace-nowrap ${
              activeTab === tab.id 
                ? 'bg-slate-800 dark:bg-indigo-600 text-white' 
                : 'bg-white dark:bg-slate-900 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 border border-b-0 border-slate-100 dark:border-slate-800'
            }`}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {/* Dynamic Tab Content */}
      <div className="min-h-[400px]">
        
        {/* TAB 1: MODERATION */}
        {activeTab === 'moderation' && (
          <div className="space-y-4 animate-fade-in">
            {queue.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2rem]">
                <Check className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">Queue is Clear</h3>
                <p className="text-slate-500">No pending reports to review.</p>
              </div>
            ) : (
              queue.map((item) => (
                <div key={item.report_id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 md:p-6 rounded-[2rem] flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="font-black text-slate-800 dark:text-white text-lg">{item.title}</span>
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase rounded-lg">{item.type}</span>
                    </div>
                    <p className="text-sm font-medium text-slate-500">Uploaded by <span className="font-bold text-indigo-500">{item.creator}</span> • {item.date}</p>
                    <p className="text-sm text-rose-500 font-bold flex items-center gap-2 bg-rose-50 dark:bg-rose-500/10 w-fit px-3 py-1 rounded-lg">
                      <AlertTriangle size={14} /> Reason: {item.reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Fixed: Passing item.report_id instead of item.id */}
                    <button onClick={() => handleModerate(item.report_id, 'approve')} className="flex-1 md:flex-none p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-xl font-bold text-sm transition-colors flex justify-center items-center gap-2">
                      <Check size={16} /> Approve
                    </button>
                    <button onClick={() => handleModerate(item.report_id, 'delete')} className="flex-1 md:flex-none p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl font-bold text-sm transition-colors flex justify-center items-center gap-2">
                      <Trash2 size={16} /> Takedown
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[2.5rem] overflow-hidden animate-fade-in">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800">
                  <tr className="text-xs font-black text-slate-400 uppercase tracking-wider">
                    <th className="px-6 py-4">Account Name</th>
                    <th className="px-6 py-4">Email Address</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-200">{user.name}</td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-500">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 text-xs font-black uppercase rounded-lg ${user.role === 'admin' ? 'bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`flex items-center gap-1.5 text-sm font-bold ${user.status === 'active' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          <span className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {user.role !== 'admin' && (
                          <button 
                            onClick={() => handleUserAction(user.id, user.status === 'active' ? 'suspend' : 'activate')}
                            className={`p-2 rounded-xl text-sm font-bold transition-colors ${user.status === 'active' ? 'bg-rose-50 text-rose-500 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20' : 'bg-emerald-50 text-emerald-500 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20'}`}
                          >
                            {user.status === 'active' ? <Ban size={16} /> : <Shield size={16} />}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: PLATFORM FINANCIALS */}
        {activeTab === 'financials' && (
          <div className="animate-fade-in border-t-4 border-purple-500 pt-4 rounded-3xl">
            {/* Re-using the TipDashboardPage but rendering it in Admin mode */}
            <TipDashboardPage viewType="admin" />
          </div>
        )}

      </div>
    </div>
  );
}