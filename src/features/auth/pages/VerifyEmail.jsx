import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiClient } from '../../../lib/api/client';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // 'loading', 'success', or 'error'
  const [message, setMessage] = useState('Verifying your studio access...');
  
  const token = searchParams.get('token');
  const hasFired = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Invalid or missing verification token.');
      return;
    }

    if (hasFired.current) return;
    hasFired.current = true;

    apiClient.post('/verify.php', { token })
      .then(res => {
        // Axios automatically parses the response into res.data
        const data = res.data; 
        
        if (data.error) {
          setStatus('error');
          setMessage(data.error);
        } else {
          setStatus('success');
          setMessage('Your email has been verified successfully.');
        }
      })
      .catch(err => {
        // Extract the actual error message from the backend if it exists
        const backendError = err.response?.data?.error;
        setStatus('error');
        setMessage(backendError || 'A network error occurred. Is your backend running?');
      });
  }, [token]);

    if (hasFired.current) return;
    hasFired.current = true;

    apiClient.post('/verify.php', { token })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setStatus('error');
          setMessage(data.error);
        } else {
          setStatus('success');
          setMessage('Your email has been verified successfully.');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('A network error occurred. Is your backend running?');
      });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4 font-sans">
      <div className="max-w-md w-full p-8 bg-white dark:bg-slate-800 rounded-3xl shadow-xl text-center border border-slate-100 dark:border-slate-700">
        
        {/* Dynamic Icon based on Status */}
        <div className="flex justify-center mb-6">
          {status === 'loading' && (
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center animate-pulse">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          {status === 'success' && (
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            </div>
          )}
          {status === 'error' && (
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </div>
          )}
        </div>

        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-3">
          {status === 'loading' ? 'Authenticating...' : status === 'success' ? 'Access Granted' : 'Verification Failed'}
        </h2>
        
        <p className="text-slate-600 dark:text-slate-400 mb-8">{message}</p>
        
        {/* Action Button */}
        {status !== 'loading' && (
          <button 
            onClick={() => window.location.href = '/'} 
            className={`w-full px-6 py-3 rounded-xl font-bold transition-all ${
              status === 'success' 
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-white'
            }`}
          >
            {status === 'success' ? 'Proceed to Login' : 'Return to Home'}
          </button>
        )}
      </div>
    </div>
  );
}