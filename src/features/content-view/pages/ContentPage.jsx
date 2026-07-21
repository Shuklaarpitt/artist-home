import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, MessageCircle, Share2, AlertCircle, Sparkles, DollarSign, FileText, Send, Flag, X } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';
import SecurePdfReader from '../../../components/ui/SecurePdfReader';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-sdk')) {
      return resolve(true);
    }
    const script = document.createElement('script');
    script.id = 'razorpay-sdk';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function ContentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Tipping & General Modal State
  const [isTipping, setIsTipping] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalConfig, setModalConfig] = useState({ success: true, message: '' });

  // Reporting State
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);

  // Like State
  const [likeData, setLikeData] = useState({ count: 0, isLiked: false });
  const [isLiking, setIsLiking] = useState(false);

  // Comment State
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Image Viewing State
  const [viewImage, setViewImage] = useState(false);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await apiClient.get(`/content?id=${id}`);
        setPost(response);

        const likeRes = await apiClient.get(`/like?content_id=${id}`);
        setLikeData({ count: likeRes.totalLikes, isLiked: likeRes.isLiked });

        const commentsRes = await apiClient.get(`/comment?content_id=${id}`);
        setComments(Array.isArray(commentsRes) ? commentsRes : []);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load content.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchContent();
  }, [id]);

  const handleShare = async () => {
    const shareData = { title: post.title, text: `Check out "${post.title}" by ${post.creator}!`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(window.location.href); alert('Link copied to clipboard!'); }
    } catch (err) { console.error('Error sharing:', err); }
  };

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    const previousState = { ...likeData };
    setLikeData({
      count: previousState.isLiked ? previousState.count - 1 : previousState.count + 1,
      isLiked: !previousState.isLiked
    });
    try {
      const response = await apiClient.post('/like', { content_id: id });
      setLikeData({ count: response.totalLikes, isLiked: response.action === 'liked' });
    } catch (err) {
      setLikeData(previousState);
      alert(err.response?.data?.error || 'Failed to like post.');
    } finally {
      setIsLiking(false);
    }
  };

  const handleTip = async () => {
    if (!post || !post.user_id) {
      setModalConfig({ success: false, message: "Error: Cannot identify the creator's ID." });
      setShowModal(true);
      return;
    }
    setIsTipping(true);
    try {
      const res = await loadRazorpayScript();
      if (!res) {
        setModalConfig({ success: false, message: "Failed to load Razorpay SDK. Check your internet connection." });
        setShowModal(true);
        setIsTipping(false);
        return;
      }

      const orderResponse = await apiClient.post('/tip', { content_id: id, receiver_id: post.user_id });

      const options = {
        key: orderResponse.key,
        amount: orderResponse.amount * 100,
        currency: "INR",
        name: "Artist Home",
        description: `Tip for ${post.title}`,
        order_id: orderResponse.order_id,
        handler: async function (response) {
          try {
            await apiClient.put('/tip', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            setModalConfig({ success: true, message: "Your tip has been securely processed and sent to the creator!" });
            setShowModal(true);
          } catch (verifyErr) {
            setModalConfig({ success: false, message: verifyErr.response?.data?.error || "Payment verification failed." });
            setShowModal(true);
          }
        },
        theme: { color: "#34d399" }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        setModalConfig({ success: false, message: "Payment failed: " + response.error.description });
        setShowModal(true);
      });
      paymentObject.open();
    } catch (err) {
      setModalConfig({ success: false, message: err.response?.data?.error || "Failed to initialize tipping system." });
      setShowModal(true);
    } finally {
      setIsTipping(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportReason.trim()) return;
    setIsSubmittingReport(true);
    try {
      await apiClient.post('/report.php', { content_id: id, reason: reportReason });
      setShowReportModal(false);
      setReportReason('');
      setModalConfig({ success: true, message: "Report submitted. Our moderation team will review this shortly." });
      setShowModal(true);
    } catch (err) {
      setShowReportModal(false);
      setModalConfig({ success: false, message: err.response?.data?.error || "Failed to submit report." });
      setShowModal(true);
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const handleProfileClick = () => {
    navigate(`/creator/${post.user_id}`);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setIsSubmittingComment(true);
    try {
      const response = await apiClient.post('/comment', { content_id: id, text: newComment });
      let safeResponse = response;
      if (typeof response === 'string') {
        try { safeResponse = JSON.parse(response); } catch (e) { }
      }
      setComments(prev => Array.isArray(prev) ? [safeResponse, ...prev] : [safeResponse]);
      setNewComment('');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to post comment. Ensure you are logged in.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  if (isLoading) return <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4"><Sparkles className="text-slate-400 dark:text-slate-600 animate-pulse" size={40} /><p className="text-slate-500 dark:text-slate-400 font-bold text-xl animate-pulse">Loading masterpiece...</p></div>;

  if (error || !post) return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center transition-colors">
      <div className="p-8 bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-100 dark:border-rose-900/50 rounded-3xl flex flex-col items-center text-rose-500 dark:text-rose-400">
        <AlertCircle size={48} className="mb-4" />
        <h2 className="text-2xl font-black mb-2">Something went wrong</h2>
        <p className="font-bold">{error}</p>
        <button onClick={() => navigate(-1)} className="mt-6 px-6 py-3 bg-rose-500 text-white font-bold rounded-xl shadow-lg hover:bg-rose-600 transition-all">Go Back</button>
      </div>
    </div>
  );

  const mediaUrl = post.imageUrl
    ? (post.imageUrl.startsWith('http') ? post.imageUrl : `http://localhost:8080${post.imageUrl}`)
    : '';

  // UPDATED MEDIA RENDERER
  const renderMedia = () => {
    // Check if it's a standalone story or a new chapter format (Manga, Novel, etc.)
    const isPdf = post.mediaType === 'story' || post.mediaType.includes('-chapter');
    
    // Check if it's any type of video (art, podcast, or legacy video)
    const isVideo = post.mediaType.includes('video');

    if (isPdf) {
      return (
        <div className="w-full bg-slate-50 dark:bg-slate-900/80 flex justify-center py-4">
          <SecurePdfReader fileUrl={mediaUrl} />
        </div>
      );
    }

    if (isVideo) {
      return (
        <div className="w-full flex justify-center bg-black rounded-[2rem] overflow-hidden">
          <video src={mediaUrl} controls className="w-full max-h-[70vh] object-contain" />
        </div>
      );
    }

    switch (post.mediaType) {
      case 'art':
        return (
          <img
            src={mediaUrl}
            alt={post.title}
            onClick={() => setViewImage(true)}
            className="w-full max-h-[60vh] md:max-h-[70vh] object-contain bg-slate-900/5 dark:bg-black/20 backdrop-blur-3xl cursor-pointer hover:opacity-95 transition-opacity"
          />
        );
      case 'podcast': 
        return (
          <div className="w-full h-64 flex flex-col items-center justify-center bg-slate-900 dark:bg-black rounded-[2rem] p-8">
            <Sparkles className="text-indigo-400 dark:text-indigo-500 mb-6" size={48} />
            <audio controls className="w-full max-w-md">
              <source src={mediaUrl} type="audio/mpeg" />
            </audio>
          </div>
        );
      default: 
        return (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400 font-bold">
            Unsupported media format.
          </div>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 relative transition-colors duration-300">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-8 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors font-bold group">
        <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:scale-105 transition-transform"><ArrowLeft size={20} /></div>
        Back to Feed
      </button>

      {/* Main Content Card */}
      <div className="bg-white/80 dark:bg-slate-900/80 p-6 md:p-10 rounded-[3rem] shadow-[10px_10px_40px_rgba(0,0,0,0.05),inset_4px_4px_8px_rgba(255,255,255,0.8)] dark:shadow-none border border-white/60 dark:border-slate-800 mb-8 transition-colors">

        {/* Media Container */}
        <div className="w-full rounded-[2rem] overflow-hidden shadow-inner dark:shadow-none bg-slate-100 dark:bg-slate-950/50 mb-10 border-4 border-white dark:border-slate-800 transition-colors">
          {renderMedia()}
        </div>

        <div className="flex flex-col md:flex-row gap-8 justify-between">
          <div className="flex-1">
            <span className="inline-block py-1.5 px-4 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-black tracking-widest uppercase mb-4 shadow-sm dark:shadow-none border border-indigo-100 dark:border-indigo-500/20 transition-colors">
              {post.mediaType.replace('-chapter', '')}
            </span>
            <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight mb-4 leading-tight transition-colors">{post.title}</h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 font-medium whitespace-pre-wrap leading-relaxed transition-colors">{post.description}</p>
          </div>

          <div className="w-full md:w-72 flex flex-col gap-4">
            {/* Creator Box */}
            <div onClick={handleProfileClick} className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border-2 border-white dark:border-slate-700 shadow-inner dark:shadow-none flex items-center gap-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform shrink-0">
                <span className="text-white text-xl font-black">{post.creator.charAt(0).toUpperCase()}</span>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Creator</p>
                <p className="text-lg font-bold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">{post.creator}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={handleLike} disabled={isLiking} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-2xl font-bold border-2 shadow-sm dark:shadow-none transition-all ${likeData.isLiked ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-100 dark:border-rose-500/20 hover:bg-rose-100 dark:hover:bg-rose-500/20' : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-50 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                <Heart size={20} fill={likeData.isLiked ? "currentColor" : "none"} />
                {likeData.count > 0 ? likeData.count : 'Like'}
              </button>
              <button onClick={handleShare} className="flex-1 flex items-center justify-center gap-2 p-3 rounded-2xl bg-white dark:bg-slate-800 text-blue-500 dark:text-blue-400 font-bold border-2 border-slate-50 dark:border-slate-700 shadow-sm dark:shadow-none hover:scale-105 hover:bg-blue-50 dark:hover:bg-slate-700 transition-all">
                <Share2 size={20} /> Share
              </button>
            </div>

            <button onClick={handleTip} disabled={isTipping} className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-emerald-500 text-white font-black shadow-lg dark:shadow-none hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50">
              <DollarSign size={20} /> {isTipping ? 'Processing...' : 'Tip Creator'}
            </button>

            {/* Report Button */}
            <button onClick={() => setShowReportModal(true)} className="flex items-center justify-center gap-2 mt-2 text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400 font-bold text-sm transition-colors group">
              <Flag size={14} className="group-hover:animate-pulse" /> Report this post
            </button>
          </div>
        </div>
      </div>

      {/* --- COMMENTS SECTION --- */}
      <div className="bg-white/80 dark:bg-slate-900/80 p-6 md:p-10 rounded-[3rem] shadow-[10px_10px_40px_rgba(0,0,0,0.05),inset_4px_4px_8px_rgba(255,255,255,0.8)] dark:shadow-none border border-white/60 dark:border-slate-800 transition-colors">
        <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-6 flex items-center gap-2 transition-colors">
          <MessageCircle size={28} className="text-indigo-400 dark:text-indigo-500" /> Discussion ({Array.isArray(comments) ? comments.length : 0})
        </h3>

        <form onSubmit={handleCommentSubmit} className="mb-10 flex gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0 border-2 border-white dark:border-slate-700 shadow-inner dark:shadow-none transition-colors">
            <span className="text-slate-500 dark:text-slate-400 font-bold">You</span>
          </div>
          <div className="flex-1 relative">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts on this piece..."
              className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 py-4 pl-4 pr-16 rounded-2xl shadow-inner dark:shadow-none focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
            />
            <button
              type="submit"
              disabled={isSubmittingComment || !newComment.trim()}
              className="absolute right-2 top-2 bottom-2 p-2 bg-indigo-500 text-white rounded-xl shadow-md hover:bg-indigo-600 disabled:opacity-50 transition-colors flex items-center justify-center"
            >
              <Send size={18} />
            </button>
          </div>
        </form>

        <div className="space-y-6">
          {!Array.isArray(comments) || comments.length === 0 ? (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500 font-medium transition-colors">
              No comments yet. Be the first to share your thoughts!
            </div>
          ) : (
            comments.map((comment, index) => {
              const uniqueKey = comment.id || `temp-${index}`;
              const safeName = comment.commenter || 'Unknown User';
              const safeInitial = safeName.charAt(0).toUpperCase();
              const safeText = comment.text || '';
              let displayDate = 'Just now';

              if (comment.created_at) {
                const dateObj = new Date(comment.created_at.replace(' ', 'T'));
                if (!isNaN(dateObj)) displayDate = dateObj.toLocaleDateString();
              }

              return (
                <div key={uniqueKey} className="flex gap-4 group">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 flex items-center justify-center shrink-0 border-2 border-white dark:border-slate-600 shadow-sm dark:shadow-none group-hover:scale-105 transition-all">
                    <span className="text-slate-600 dark:text-slate-300 font-bold">{safeInitial}</span>
                  </div>
                  <div className="flex-1 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl rounded-tl-none shadow-sm dark:shadow-none border border-slate-100 dark:border-slate-800 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-bold text-slate-800 dark:text-slate-200 transition-colors">{safeName}</span>
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500 transition-colors">
                        {displayDate}
                      </span>
                    </div>
                    {safeText && <p className="text-slate-600 dark:text-slate-400 leading-relaxed transition-colors">{safeText}</p>}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* --- REPORT MODAL --- */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 max-w-lg w-full rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 dark:border-slate-800 transition-colors">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 rounded-xl">
                  <Flag size={24} />
                </div>
                <h3 className="text-2xl font-black text-slate-800 dark:text-white">Report Content</h3>
              </div>
              <button onClick={() => setShowReportModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-4">
              <p className="text-slate-500 dark:text-slate-400 font-medium mb-4">Please select a reason for reporting this post to our moderation team.</p>

              <div className="space-y-2">
                {['Copyright Violation / Stolen Artwork', 'Inappropriate or Offensive Content', 'Spam or Misleading', 'Other'].map(reason => (
                  <label key={reason} className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-colors ${reportReason === reason ? 'border-rose-500 bg-rose-50 dark:bg-rose-500/10 dark:border-rose-500/50' : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'}`}>
                    <input
                      type="radio"
                      name="reportReason"
                      value={reason}
                      onChange={(e) => setReportReason(e.target.value)}
                      className="hidden"
                    />
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${reportReason === reason ? 'border-rose-500' : 'border-slate-300 dark:border-slate-600'}`}>
                      {reportReason === reason && <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />}
                    </div>
                    <span className={`font-bold ${reportReason === reason ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>{reason}</span>
                  </label>
                ))}
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowReportModal(false)} className="flex-1 py-4 font-bold rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                <button type="submit" disabled={!reportReason || isSubmittingReport} className="flex-1 py-4 font-bold rounded-2xl bg-rose-500 text-white shadow-lg hover:bg-rose-600 transition-colors disabled:opacity-50">
                  {isSubmittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- SUCCESS/ERROR MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 max-w-md w-full rounded-[2.5rem] p-8 shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center text-center transform scale-100 transition-colors">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-lg ${modalConfig.success ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400'}`}>
              {modalConfig.success ? <Sparkles size={40} /> : <AlertCircle size={40} />}
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2 transition-colors">
              {modalConfig.success ? 'Success!' : 'Error'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-8 leading-relaxed transition-colors">
              {modalConfig.message}
            </p>
            <button
              onClick={() => setShowModal(false)}
              className={`w-full py-4 rounded-2xl font-black text-white shadow-lg dark:shadow-none transition-transform active:scale-95 ${modalConfig.success ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 shadow-emerald-200' : 'bg-gradient-to-r from-rose-400 to-rose-500 shadow-rose-200'}`}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
      {/* --- IMAGE LIGHTBOX MODAL --- */}
      {viewImage && post?.mediaType === 'art' && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-fade-in" 
          onClick={() => setViewImage(false)}
        >
          <div className="relative flex justify-center w-full max-w-5xl h-full items-center">
            <button 
              onClick={() => setViewImage(false)} 
              className="absolute top-4 right-4 md:top-8 md:right-8 text-white/70 hover:text-white bg-black/40 hover:bg-black/60 p-3 rounded-full transition-all z-10"
            >
              <X size={28} />
            </button>
            <img 
              src={mediaUrl} 
              alt={post.title} 
              className="max-w-full max-h-[90vh] object-contain rounded-[2rem] shadow-2xl" 
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
        </div>
      )}
    </div>
  );
}