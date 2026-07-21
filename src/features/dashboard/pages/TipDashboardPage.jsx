import React, { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownLeft, IndianRupee, User, FileText, Calendar, ShieldAlert } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';

export default function TipDashboardPage({ viewType = 'supporter' }) {
  const [ledger, setLedger] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Compute the total money based on the view
  const totalVolume = ledger.reduce((sum, item) => sum + parseFloat(item.amount), 0);

  useEffect(() => {
    const fetchLedgerData = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/tips-ledger?view=${viewType}`);

        if (response && response.transactions) {
          setLedger(response.transactions);
          setIsAdmin(response.is_admin);
        } else {
          setLedger([]);
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Could not download ledger records. Ensure you are logged in.');
      } finally {
        setLoading(false);
      }
    };

    fetchLedgerData();
  }, [viewType]);

  if (loading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-bold animate-pulse">Authenticating and analyzing financial records...</div>;
  if (error) return <div className="p-8 text-rose-500 font-bold text-center bg-rose-50 dark:bg-rose-900/20 rounded-2xl transition-colors">{error}</div>;

  // Dynamic UI configuration based on the view
  const config = {
    supporter: {
      title: "My Wallet (Tips Given)",
      iconColor: "text-blue-400",
      targetColumn: "Supported Creator",
      getPrimaryUser: (tx) => tx.receiver_name,
      Icon: ArrowUpRight
    },
    creator: {
      title: "Creator Studio Earnings",
      iconColor: "text-emerald-400",
      targetColumn: "Tipped By",
      getPrimaryUser: (tx) => tx.sender_name,
      Icon: ArrowDownLeft
    },
    admin: {
      title: "Global Platform Ledger",
      iconColor: "text-purple-400",
      targetColumn: "Sender → Receiver",
      getPrimaryUser: (tx) => `${tx.sender_name} → ${tx.receiver_name}`,
      Icon: ShieldAlert
    }
  }[viewType];

  return (
    <div className="w-full py-8 transition-colors duration-300">
      {/* Analytics Widget */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white p-8 rounded-[2.5rem] shadow-xl mb-8 relative overflow-hidden transition-colors">
        <div className="relative z-10">
          <p className="text-slate-400 font-bold text-sm uppercase tracking-wider mb-1">{config.title}</p>
          <h2 className="text-4xl font-black tracking-tight flex items-baseline">
            <span className={`${config.iconColor} text-2xl font-black mr-1`}>₹</span>
            {totalVolume.toLocaleString('en-IN')}
          </h2>
        </div>
        <div className="absolute right-6 bottom-6 text-slate-800 opacity-20 transform translate-x-4 translate-y-4">
          <IndianRupee size={160} />
        </div>
      </div>

      {/* Transaction Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex justify-between items-center transition-colors">
          <h3 className="text-xl font-black text-slate-800 dark:text-white transition-colors">Transaction Stream</h3>
          {viewType === 'admin' && <span className="bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider transition-colors">God Mode</span>}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500 text-xs font-black uppercase tracking-wider bg-slate-50/30 dark:bg-slate-800/30 transition-colors">
                <th className="px-8 py-4">{config.targetColumn}</th>
                <th className="px-8 py-4">Artwork Target</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-8 py-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/60 font-medium text-slate-600 dark:text-slate-400 transition-colors">
              {ledger.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-12 text-slate-400 dark:text-slate-500 font-bold transition-colors">
                    No transactions found for this view.
                  </td>
                </tr>
              ) : (
                ledger.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-8 py-5 text-slate-800 dark:text-slate-200 font-bold flex items-center gap-3 transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors">
                        <User size={14} />
                      </div>
                      {config.getPrimaryUser(tx)}
                    </td>
                    <td className="px-8 py-5 text-slate-500 dark:text-slate-400 truncate max-w-[200px] transition-colors">
                      <span className="flex items-center gap-1.5"><FileText size={14} className="text-slate-400 dark:text-slate-500 shrink-0 transition-colors" /> {tx.content_title}</span>
                    </td>
                    <td className="px-6 py-5 font-black text-slate-800 dark:text-slate-200 flex items-center gap-1 transition-colors">
                      {/* Updated dynamic icon color logic */}
                      <config.Icon
                        size={14}
                        className={
                          viewType === 'creator' ? 'text-emerald-500' :
                            viewType === 'supporter' ? 'text-rose-500' :
                              'text-slate-400 dark:text-slate-500'
                        }
                      />
                      ₹{parseFloat(tx.amount)}
                    </td>
                    <td className="px-8 py-5 text-slate-400 dark:text-slate-500 text-sm transition-colors">
                      <span className="flex items-center gap-1.5"><Calendar size={14} /> {new Date(tx.created_at.replace(' ', 'T')).toLocaleDateString()}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}