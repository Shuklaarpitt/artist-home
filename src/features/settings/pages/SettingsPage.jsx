import React, { useState, useEffect } from 'react';
import { Moon, Sun, Monitor, Bell, Shield, Trash2, Download, Key, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useTheme } from '../../../lib/contexts/ThemeContext';
import { apiClient } from '../../../lib/api/client';

const Switch = ({ enabled, onChange, disabled }) => (
  <button
    type="button"
    onClick={onChange}
    disabled={disabled}
    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${enabled ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-600'}`}
  >
    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-sm ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
  </button>
);

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();

  // Real Database Preferences State
  const [preferences, setPreferences] = useState({ emailAlerts: true, publicProfile: true });
  const [isLoadingPrefs, setIsLoadingPrefs] = useState(true);

  // Security: Password State
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({ type: '', message: '' });

  // Security: Deletion State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  // 1. Fetch preferences on load
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await apiClient.get('/settings.php?action=preferences');
        setPreferences({
          emailAlerts: response.email_alerts,
          publicProfile: response.public_profile
        });
      } catch (err) {
        console.error("Failed to load preferences", err);
      } finally {
        setIsLoadingPrefs(false);
      }
    };
    fetchPreferences();
  }, []);

  // 2. Optimistic UI Toggle Handler
  const handleToggle = async (key) => {
    const currentValue = preferences[key];
    const newValue = !currentValue;

    // Update UI instantly for a snappy feel
    setPreferences(prev => ({ ...prev, [key]: newValue }));

    try {
      await apiClient.post('/settings.php?action=update-preferences', {
        email_alerts: key === 'emailAlerts' ? newValue : preferences.emailAlerts,
        public_profile: key === 'publicProfile' ? newValue : preferences.publicProfile
      });
    } catch (err) {
      // Revert if the server fails
      setPreferences(prev => ({ ...prev, [key]: currentValue }));
      alert("Failed to save preference. Please try again.");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordStatus({ type: '', message: '' });

    if (passwords.new !== passwords.confirm) {
      setPasswordStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }
    if (passwords.new.length < 8) {
      setPasswordStatus({ type: 'error', message: 'New password must be at least 8 characters.' });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await apiClient.post('/settings.php?action=change-password', {
        current_password: passwords.current,
        new_password: passwords.new
      });
      setPasswordStatus({ type: 'success', message: 'Password successfully updated.' });
      setPasswords({ current: '', new: '', confirm: '' });
    } catch (err) {
      setPasswordStatus({ type: 'error', message: err.response?.data?.error || 'Failed to update password.' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setDeleteError('');
    setIsDeleting(true);

    try {
      await apiClient.post('/settings.php?action=delete-account', {
        password: deletePassword
      });
      localStorage.removeItem('artist_auth_token');
      window.location.href = '/';
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to delete account.');
      setIsDeleting(false);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const token = localStorage.getItem('artist_auth_token');
      // Replace localhost with your live URL if deploying
      const response = await fetch('http://localhost:8080/api/export.php', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Failed to compile data from the server.");
      }

      // Convert the response to a file blob
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      // Create a hidden link and click it to trigger the download
      const link = document.createElement('a');
      link.href = url;
      link.download = `artist_home_export_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-transparent pt-8 pb-16 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight transition-colors">Application Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-2 transition-colors">Manage your app preferences, notifications, and security.</p>
        </div>

        <div className="space-y-8">

          {/* 1. Appearance Settings */}
          <section className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors duration-300">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 rounded-xl"><Sun size={20} /></div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Appearance</h2>
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 transition-colors">Interface Theme</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button onClick={() => setTheme('light')} className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 font-bold transition-all ${theme === 'light' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' : 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'}`}>
                    <Sun size={18} /> Light
                  </button>
                  <button onClick={() => setTheme('dark')} className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 font-bold transition-all ${theme === 'dark' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' : 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'}`}>
                    <Moon size={18} /> Dark
                  </button>
                  <button onClick={() => setTheme('system')} className={`flex items-center justify-center gap-2 p-4 rounded-2xl border-2 font-bold transition-all ${theme === 'system' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' : 'border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-600'}`}>
                    <Monitor size={18} /> System
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Security (Password Management) */}
          <section className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors duration-300">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
              <div className="p-3 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-xl"><Key size={20} /></div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Account Security</h2>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="password"
                  placeholder="Current Password"
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 transition-colors md:col-span-2"
                />
                <input
                  type="password"
                  placeholder="New Password"
                  value={passwords.new}
                  onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 transition-colors"
                />
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  required
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 transition-colors"
                />
              </div>

              {passwordStatus.message && (
                <div className={`p-4 rounded-2xl flex items-center gap-2 font-bold text-sm ${passwordStatus.type === 'error' ? 'bg-rose-50 text-rose-500 dark:bg-rose-500/10' : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10'}`}>
                  {passwordStatus.type === 'error' ? <XCircle size={18} /> : <CheckCircle size={18} />}
                  {passwordStatus.message}
                </div>
              )}

              <button type="submit" disabled={isUpdatingPassword} className="px-8 py-4 bg-slate-800 dark:bg-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:bg-slate-700 dark:hover:bg-indigo-500 transition-all disabled:opacity-50 mt-4">
                {isUpdatingPassword ? 'Updating...' : 'Save New Password'}
              </button>
            </form>
          </section>

          {/* 3. Notifications & Privacy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors duration-300">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 rounded-xl"><Bell size={20} /></div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Notifications</h2>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 transition-colors">Email Alerts</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Receive emails for new tips.</p>
                </div>
                <Switch
                  enabled={preferences.emailAlerts}
                  disabled={isLoadingPrefs}
                  onChange={() => handleToggle('emailAlerts')}
                />
              </div>
            </section>

            <section className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-8 md:p-10 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors duration-300">
              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 rounded-xl"><Shield size={20} /></div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white transition-colors">Privacy</h2>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200 transition-colors">Public Profile</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Visible on the Home Feed.</p>
                </div>
                <Switch
                  enabled={preferences.publicProfile}
                  disabled={isLoadingPrefs}
                  onChange={() => handleToggle('publicProfile')}
                />
              </div>
            </section>
          </div>

          {/* 4. Danger Zone */}
          <section className="bg-rose-50/50 dark:bg-rose-950/20 rounded-[2.5rem] p-8 md:p-10 border-2 border-rose-100 dark:border-rose-900/30 transition-colors duration-300">
            <h2 className="text-xl font-bold text-rose-600 dark:text-rose-500 mb-6 transition-colors">Danger Zone</h2>

            <div className="space-y-4">
              <button
                onClick={handleExportData}
                disabled={isExporting}
                className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="text-left">
                  <p className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                    {isExporting ? 'Compiling Data...' : 'Export Personal Data'}
                  </p>
                  <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Download a copy of all your uploaded works and tips.</p>
                </div>
                <Download className={`text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors ${isExporting ? 'animate-bounce' : ''}`} size={20} />
              </button>

              {!showDeleteConfirm ? (
                <button onClick={() => setShowDeleteConfirm(true)} className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800/50 rounded-2xl border border-rose-100 dark:border-rose-900/50 hover:border-rose-300 dark:hover:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors group">
                  <div className="text-left">
                    <p className="font-bold text-rose-600 dark:text-rose-500 transition-colors">Delete Account</p>
                    <p className="text-sm text-rose-500/70 dark:text-rose-400/70 transition-colors">Permanently erase your account and all data. This cannot be undone.</p>
                  </div>
                  <Trash2 className="text-rose-400 dark:text-rose-500 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors" size={20} />
                </button>
              ) : (
                <form onSubmit={handleDeleteAccount} className="bg-white dark:bg-slate-900/80 border border-rose-200 dark:border-rose-800 p-6 rounded-2xl space-y-4 transition-colors">
                  <div className="flex items-start gap-3 text-rose-600 dark:text-rose-400 font-bold text-sm mb-4">
                    <AlertTriangle size={20} className="shrink-0" />
                    <p>This action cannot be undone. Enter your password to confirm termination.</p>
                  </div>

                  <input
                    type="password"
                    placeholder="Account Password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-rose-200 dark:border-rose-800/50 p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium text-slate-700 dark:text-white transition-colors"
                  />

                  {deleteError && <p className="text-rose-500 font-bold text-sm">{deleteError}</p>}

                  <div className="flex gap-3">
                    <button type="button" onClick={() => { setShowDeleteConfirm(false); setDeletePassword(''); setDeleteError(''); }} className="flex-1 py-3 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                      Cancel
                    </button>
                    <button type="submit" disabled={isDeleting} className="flex-1 py-3 bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-200 dark:shadow-none hover:bg-rose-700 disabled:opacity-50 transition-all">
                      {isDeleting ? 'Erasing Data...' : 'Permanently Delete'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}