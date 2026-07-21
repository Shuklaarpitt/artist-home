import React from 'react';
import TipDashboardPage from './TipDashboardPage';
import { Wallet } from 'lucide-react';

export default function WalletPage() {
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-transparent pt-8 pb-16 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Header Section: Consistent with other pages */}
        <div className="flex items-center gap-4 mb-8">
          <div className="p-4 bg-indigo-500 text-white rounded-3xl shadow-lg shadow-indigo-500/20">
            <Wallet size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight transition-colors">My Wallet</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium transition-colors">Manage your financial history and outgoing tips.</p>
          </div>
        </div>

        {/* Financial Dashboard Engine */}
        {/* We pass 'supporter' so it specifically queries the money you have sent */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm dark:shadow-none p-6 transition-colors duration-300">
          <TipDashboardPage viewType="supporter" />
        </div>
        
      </div>
    </div>
  );
}