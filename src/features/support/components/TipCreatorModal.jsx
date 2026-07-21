import React, { useState } from 'react';
import { X, DollarSign, Heart, CheckCircle } from 'lucide-react';

export default function TipCreatorModal({ isOpen, onClose, creatorName }) {
  const [amount, setAmount] = useState(5);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleTip = () => {
    setIsSubmitting(true);
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
      }, 2000);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-slate-50 rounded-[2rem] p-8 shadow-[10px_10px_30px_rgba(0,0,0,0.1),inset_2px_2px_4px_rgba(255,255,255,0.8)] border border-white/60">
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-slate-100 text-slate-400 hover:text-slate-600 shadow-inner active:scale-95 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="text-center py-8 space-y-4 flex flex-col items-center">
            <CheckCircle className="w-16 h-16 text-emerald-500 animate-bounce" />
            <h3 className="text-2xl font-bold text-slate-800">Payment Sent!</h3>
            <p className="text-slate-500 font-medium">You just supported {creatorName}.</p>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2 mb-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-50 text-rose-500 shadow-inner mb-2">
                <Heart className="w-6 h-6 fill-rose-500" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800">Support {creatorName}</h3>
              <p className="text-slate-500 text-sm">Directly fund the art you love.</p>
            </div>

            <div className="space-y-6">
              {/* Preset Amounts */}
              <div className="flex gap-4 justify-center">
                {[5, 10, 20].map((val) => (
                  <button
                    key={val}
                    onClick={() => setAmount(val)}
                    className={`flex-1 py-3 rounded-2xl font-bold transition-all border ${
                      amount === val 
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-inner'
                        : 'bg-white border-slate-100 text-slate-600 shadow-[4px_4px_10px_rgba(0,0,0,0.03)] hover:scale-[1.02]'
                    }`}
                  >
                    ${val}
                  </button>
                ))}
              </div>

              {/* Custom Amount */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <DollarSign className="w-5 h-5 text-slate-400" />
                </div>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 pl-10 p-4 rounded-2xl shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all text-slate-800 font-bold text-lg"
                />
              </div>

              {/* Message */}
              <textarea 
                rows="3"
                placeholder="Leave a supportive message (optional)..."
                className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl shadow-inner focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all text-slate-800 resize-none text-sm"
              ></textarea>

              <button 
                onClick={handleTip}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-70 disabled:hover:scale-100"
              >
                {isSubmitting ? (
                  <span className="animate-pulse">Processing...</span>
                ) : (
                  <>
                    <span>Send ${amount}</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}