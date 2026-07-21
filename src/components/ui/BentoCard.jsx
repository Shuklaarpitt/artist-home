import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Heart, MessageCircle, Mic, Video, FileText, Library } from 'lucide-react';
import { cn } from '../../lib/utils';
import { apiClient } from '../../lib/api/client';

export default function BentoCard({
  id, title, description, mediaType, imageUrl, creator, creatorImage,
  colSpan = 'col-span-1', rowSpan = 'row-span-1', onClick,
  showDescription = false, showActions = false, showAvatar = false,
  initialLikes = 0, initialIsLiked = false, commentCount = 0,
  itemType = 'content', chapterCount = 0
}) {
  const safeMediaType = mediaType?.toLowerCase() || 'art';
  const isVideo = safeMediaType.includes('video');
  const isSeries = itemType === 'series';

  let badgeText = safeMediaType === 'video-art' ? 'ART VIDEO'
    : safeMediaType === 'video-podcast' ? 'VIDCAST'
      : safeMediaType;

  if (safeMediaType.startsWith('series-')) {
    badgeText = safeMediaType.replace('series-', '').toUpperCase() + ' SERIES';
  }

  const imageSrc = imageUrl
    ? (imageUrl.startsWith('http') ? imageUrl : `http://localhost:8080${imageUrl}`)
    : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=600&auto=format&fit=crop';

  const [likes, setLikes] = useState(initialLikes);
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [isLiking, setIsLiking] = useState(false);

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!localStorage.getItem('artist_auth_token')) {
      alert('You must be logged in to interact with content.');
      return;
    }
    if (isLiking) return;
    setIsLiking(true);

    const prevLiked = isLiked;
    setIsLiked(!prevLiked);
    setLikes(prev => prevLiked ? prev - 1 : prev + 1);

    try {
      const response = await apiClient.post('/like', { content_id: id });
      setIsLiked(response.action === 'liked');
      setLikes(response.totalLikes);
    } catch (err) {
      setIsLiked(prevLiked);
      setLikes(prev => prevLiked ? prev + 1 : prev - 1);
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <article
      onClick={() => onClick?.(id)}
      className={cn(
        colSpan, rowSpan,
        'group relative flex flex-col',
        'rounded-[2rem] p-3 sm:p-4',
        'bg-white border border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)]',
        'dark:bg-slate-800 dark:border-slate-700 dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)] dark:ring-1 dark:ring-white/5',
        'transition-all duration-300 ease-out',
        'hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] dark:hover:shadow-[0_20px_50px_rgba(0,0,0,0.7)] dark:hover:ring-white/10 dark:hover:border-slate-600',
        'focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500/50 cursor-pointer'
      )}
    >
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-slate-50 dark:bg-[#0b0f19] flex items-center justify-center transition-colors">
        {(safeMediaType === 'art' || isSeries) && <img src={imageSrc} alt={title} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out" />}

        {/* FIX: Render thumbnails as <img> instead of <video> to prevent HTML crashes */}
        {isVideo && (
          <div className="absolute inset-0 bg-slate-900 dark:bg-black flex items-center justify-center group-hover:scale-[1.03] transition-transform duration-500">
            <img src={imageSrc} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Video Thumbnail" />
            <Video className="text-white z-10 drop-shadow-md relative" size={48} />
          </div>
        )}

        {safeMediaType === 'podcast' && (
          <div className="absolute inset-0 bg-slate-900 dark:bg-black flex items-center justify-center group-hover:scale-[1.03] transition-transform duration-500">
            {imageSrc && !imageSrc.match(/\.(mp3|wav|ogg)$/i) ? (
              <>
                <img src={imageSrc} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Podcast Cover" />
                <Mic className="text-white z-10 drop-shadow-md relative" size={48} />
              </>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/40 dark:to-purple-950/40 flex items-center justify-center">
                <Mic className="text-indigo-400 dark:text-indigo-500 drop-shadow-sm" size={64} />
              </div>
            )}
          </div>
        )}
        {safeMediaType === 'story' && (
          <div className="absolute inset-0 bg-slate-50 dark:bg-[#0f172a] flex items-center justify-center group-hover:scale-[1.03] transition-transform duration-500">
            <FileText className="text-slate-300 dark:text-slate-700 drop-shadow-sm" size={64} />
          </div>
        )}
        <div className="absolute top-4 left-4 z-20">
          <span className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-black px-3 py-1.5 rounded-xl uppercase tracking-widest shadow-sm ring-1 ring-black/5 dark:ring-white/10">
            {badgeText}
          </span>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-2 mt-3">
        <h3 className="text-xl font-black text-slate-900 dark:text-white line-clamp-1 leading-snug">{title}</h3>
        {showDescription && description && <p className="mt-1.5 text-base font-medium text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{description}</p>}

        <div className="flex items-center justify-between mt-auto pt-6">
          <div className="flex items-center gap-3">
            {showAvatar ? (
              <>
                {creatorImage ? (
                  <img src={creatorImage} alt={creator} className="w-8 h-8 rounded-xl object-cover shrink-0 shadow-sm ring-1 ring-black/5 dark:ring-white/10" />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 shadow-sm ring-1 ring-white/10">
                    <span className="text-white text-xs font-bold">{creator?.charAt(0).toUpperCase()}</span>
                  </div>
                )}
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{creator}</span>
              </>
            ) : (
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400">
                by <span className="text-indigo-500 dark:text-indigo-400">{creator}</span>
              </span>
            )}
          </div>

          {showActions && (
            <div className="flex gap-1 z-30">
              {isSeries ? (
                <span className="flex items-center gap-1.5 p-2 rounded-xl text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 font-bold text-sm">
                  <Library size={18} />
                  {chapterCount} {chapterCount === 1 ? 'Ch.' : 'Chs.'}
                </span>
              ) : (
                <>
                  <button
                    onClick={handleLike}
                    disabled={isLiking}
                    className={`flex items-center gap-1.5 p-2 rounded-xl transition-colors font-bold text-sm ${isLiked ? 'text-rose-500 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20' : 'text-slate-400 dark:text-slate-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10'}`}
                  >
                    <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
                    {likes > 0 && <span>{likes}</span>}
                  </button>

                  <button
                    onClick={(e) => { e.stopPropagation(); onClick?.(id); }}
                    className="flex items-center gap-1.5 p-2 rounded-xl text-slate-400 dark:text-slate-500 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors font-bold text-sm"
                  >
                    <MessageCircle size={18} />
                    {commentCount > 0 && <span>{commentCount}</span>}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

BentoCard.propTypes = {
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  mediaType: PropTypes.string.isRequired,
  imageUrl: PropTypes.string,
  creator: PropTypes.string.isRequired,
  creatorImage: PropTypes.string,
  colSpan: PropTypes.string,
  rowSpan: PropTypes.string,
  onClick: PropTypes.func,
  showDescription: PropTypes.bool,
  showActions: PropTypes.bool,
  showAvatar: PropTypes.bool,
  initialLikes: PropTypes.number,
  initialIsLiked: PropTypes.bool,
  commentCount: PropTypes.number,
  itemType: PropTypes.string,
  chapterCount: PropTypes.number
};