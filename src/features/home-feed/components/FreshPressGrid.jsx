import React, { useState, useEffect, useRef } from 'react';
import { feedService } from '../../../lib/api/feedService';
import { useNavigate } from 'react-router-dom';
import { Sparkles, AlertCircle, Palette, Headphones, BookOpen, Flame, ChevronLeft, ChevronRight } from 'lucide-react';
import BentoCard from '../../../components/ui/BentoCard';
import FreshPressHeader from './FreshPressHeader';

export default function FreshPressGrid() {
  const [feedData, setFeedData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState('art'); 
  const navigate = useNavigate();

  const carouselRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const loadFeed = async () => {
      try {
        const response = await feedService.getFreshPress();
        const rawData = Array.isArray(response) ? response : [];
        
        // OPTIMIZATION: Convert Video URLs and map Podcast Covers
        const optimizedFeed = rawData.map(item => {
          if (item.mediaType?.includes('video') && item.imageUrl?.includes('cloudinary.com')) {
            return { ...item, imageUrl: item.imageUrl.replace(/\.(mp4|webm|ogg)$/i, '.jpg') };
          }
          // NEW: If it is a podcast and has a cover image, pass the cover to BentoCard
          if (item.mediaType === 'podcast' && item.cover_image_path) {
            return { ...item, imageUrl: item.cover_image_path };
          }
          return item;
        });

        setFeedData(optimizedFeed);
      } catch (err) {
        setError('Failed to load the feed. Make sure your PHP server is running.');
      } finally {
        setIsLoading(false);
      }
    };
    loadFeed();
  }, []);

  const handleScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const centerPosition = container.scrollLeft + container.clientWidth / 2;
    let closestIndex = 0;
    let minDistance = Infinity;

    Array.from(container.children).forEach((child, index) => {
      const childCenter = child.offsetLeft + child.clientWidth / 2;
      const distance = Math.abs(centerPosition - childCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    if (closestIndex !== activeIndex) setActiveIndex(closestIndex);
  };

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (isLoading) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Sparkles className="text-slate-400 dark:text-slate-600 animate-pulse" size={32} />
        <p className="text-slate-500 dark:text-slate-400 font-bold text-lg animate-pulse">Curating the archive...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-6 bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-100 dark:border-rose-900/50 rounded-3xl flex flex-col items-center justify-center text-rose-500 dark:text-rose-400 transition-colors">
        <AlertCircle size={32} className="mb-2" />
        <p className="font-bold">{error}</p>
      </div>
    );
  }

  const freshWorks = feedData.slice(0, 10);
  const categorizedWorks = feedData.filter(item => {
    const type = item.mediaType?.toLowerCase() || '';
    if (activeTab === 'art') return type === 'art' || type === 'video-art' || type === 'video';
    if (activeTab === 'podcast') return type === 'podcast' || type === 'video-podcast';
    if (activeTab === 'story') return type === 'story' || type.startsWith('series-');
    return false;
  });

  return (
    <div className="py-8 transition-colors duration-300 w-full overflow-hidden">
      
      <div className="mb-10 max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 rounded-2xl shadow-inner dark:shadow-none border border-transparent dark:border-rose-500/10">
            <Flame size={24} />
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight">Trending Now</h2>
            <p className="text-slate-500 dark:text-slate-400 font-medium">The 10 hottest uploads across the studio.</p>
          </div>
        </div>
      </div>

      {freshWorks.length > 0 ? (
        <div className="relative w-full group mb-8">
          <button onClick={() => scrollCarousel('left')} className="absolute left-4 md:left-12 top-1/2 -translate-y-1/2 z-40 p-4 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/5 dark:ring-white/10 hover:scale-110 active:scale-95 transition-all opacity-0 group-hover:opacity-100 hidden md:block"><ChevronLeft size={24} /></button>
          <button onClick={() => scrollCarousel('right')} className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 z-40 p-4 bg-white dark:bg-slate-800 text-slate-800 dark:text-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] ring-1 ring-black/5 dark:ring-white/10 hover:scale-110 active:scale-95 transition-all opacity-0 group-hover:opacity-100 hidden md:block"><ChevronRight size={24} /></button>

          <div ref={carouselRef} onScroll={handleScroll} className="flex gap-8 overflow-x-auto overflow-y-hidden snap-x snap-mandatory py-16 px-[calc(50%-140px)] md:px-[calc(50%-160px)] hide-scrollbar">
            {freshWorks.map((item, idx) => {
              const isCenter = activeIndex === idx;
              return (
                <div 
                  key={`${item.item_type || 'item'}-${item.id}`}
                  className={`shrink-0 w-[280px] md:w-[320px] snap-center transition-all duration-700 ease-out origin-center ${isCenter ? "scale-[1.05] md:scale-110 opacity-100 z-30 drop-shadow-[0_20px_40px_rgba(0,0,0,0.15)] dark:drop-shadow-[0_25px_50px_rgba(0,0,0,0.8)]" : "scale-95 md:scale-90 opacity-40 z-10 hover:opacity-70 cursor-pointer"}`}
                  onClick={() => {
                    if (!isCenter) {
                      const container = carouselRef.current;
                      const child = container.children[idx];
                      container.scrollTo({ left: child.offsetLeft - container.clientWidth / 2 + child.clientWidth / 2, behavior: 'smooth' });
                    }
                  }}
                >
                  <div className={isCenter ? "" : "pointer-events-none"}>
                    <BentoCard
                      id={item.id} title={item.title} description={item.description}
                      mediaType={item.mediaType} imageUrl={item.imageUrl} creator={item.creator} creatorImage={item.creator_image}
                      initialLikes={parseInt(item.total_likes) || 0} initialIsLiked={parseInt(item.is_liked) > 0} commentCount={parseInt(item.total_comments) || 0}
                      itemType={item.item_type} chapterCount={parseInt(item.chapter_count) || 0}
                      showDescription={true} showAvatar={true} showActions={true}
                      onClick={(id) => navigate(item.item_type === 'series' ? `/series/${id}` : `/content/${id}`)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 text-slate-500 font-medium mb-16">The studio is empty. Be the first to upload.</div>
      )}

      {/* --- MATTE LINE DIVIDER --- */}
      <div className="w-full max-w-5xl mx-auto py-8 px-4 mb-4">
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-800 to-transparent"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="px-4 mb-10 text-center flex flex-col items-center">
          <h2 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-8 tracking-tight">Explore the Archive</h2>
          
          <div className="inline-flex p-1.5 bg-slate-100 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800/80 rounded-2xl w-full md:w-auto overflow-x-auto hide-scrollbar shadow-inner dark:shadow-none">
            {[
              { id: 'art', label: 'Visual Art', icon: Palette, color: 'text-orange-500 dark:text-orange-400' },
              { id: 'podcast', label: 'Music & Podcasts', icon: Headphones, color: 'text-teal-500 dark:text-teal-400' },
              { id: 'story', label: 'Written Stories', icon: BookOpen, color: 'text-fuchsia-500 dark:text-fuchsia-400' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 ${isActive ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-[0_4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_12px_rgba(0,0,0,0.5)] ring-1 ring-black/5 dark:ring-white/10' : 'text-slate-500 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  <Icon size={16} className={isActive ? tab.color : 'opacity-50'} /> 
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-4 pb-16" key={activeTab}>
          {categorizedWorks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
              {categorizedWorks.map((item) => (
                <BentoCard
                  key={`${item.item_type || 'item'}-${item.id}`}
                  id={item.id} title={item.title} description={item.description}
                  mediaType={item.mediaType} imageUrl={item.imageUrl} creator={item.creator} creatorImage={item.creator_image}
                  initialLikes={parseInt(item.total_likes) || 0} initialIsLiked={parseInt(item.is_liked) > 0} commentCount={parseInt(item.total_comments) || 0}
                  itemType={item.item_type} chapterCount={parseInt(item.chapter_count) || 0}
                  showDescription={true} showAvatar={true} showActions={true}
                  onClick={(id) => navigate(item.item_type === 'series' ? `/series/${id}` : `/content/${id}`)}
                />
              ))}
            </div>
          ) : (
            <div className="w-full py-20 bg-slate-50 dark:bg-slate-900/30 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800/80 flex flex-col items-center justify-center text-center transition-colors animate-in fade-in duration-300">
              <Sparkles className="text-slate-300 dark:text-slate-700 mb-4" size={48} />
              <h3 className="text-2xl font-black text-slate-700 dark:text-slate-400 mb-2">No {activeTab}s found</h3>
              <p className="text-slate-500 font-medium">This section of the archive is currently empty.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}