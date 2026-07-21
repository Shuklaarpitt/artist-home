import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, User } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';
import BentoGrid from '../../../components/ui/BentoGrid';
import BentoCard from '../../../components/ui/BentoCard';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const navigate = useNavigate();
  const [results, setResults] = useState({ creators: [], works: [], suggestions: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const response = await apiClient.get(`/search.php?q=${encodeURIComponent(query)}`);
        
        // OPTIMIZATION: Handle Video Thumbnails and Podcast Covers for Search Results
        const optimizedWorks = (response.works || []).map(item => {
          if (item.mediaType?.includes('video') && item.imageUrl?.includes('cloudinary.com')) {
            return { ...item, imageUrl: item.imageUrl.replace(/\.(mp4|webm|ogg)$/i, '.jpg') };
          }
          if (item.mediaType === 'podcast' && item.cover_image_path) {
            return { ...item, imageUrl: item.cover_image_path };
          }
          return item;
        });

        setResults({
          creators: response.creators || [],
          works: optimizedWorks,
          suggestions: response.suggestions || []
        });

      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (query) fetchResults();
  }, [query]);

  if (isLoading) return <div className="p-12 text-center text-slate-500 font-bold animate-pulse">Searching the studio...</div>;

  return (
    <div className="py-8 px-4 max-w-7xl mx-auto transition-colors duration-300">
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-3">
          <Search className="text-indigo-500" size={32} /> Results for "{query}"
        </h1>
        
        {/* Render API Suggestions (For potential future use or immediate display) */}
        {results.suggestions.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-sm font-bold text-slate-400 py-1">Related:</span>
            {results.suggestions.map((suggestion, idx) => (
              <button 
                key={idx} 
                onClick={() => navigate(`/search?q=${encodeURIComponent(suggestion)}`)}
                className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-sm font-bold rounded-lg hover:bg-indigo-50 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Creator Results */}
      {results.creators.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-6">Creators</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.creators.map(creator => (
              <div 
                key={creator.id} 
                onClick={() => navigate(`/creator/${creator.id}`)}
                className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2rem] flex items-center gap-4 cursor-pointer hover:-translate-y-1 hover:shadow-lg dark:hover:border-slate-700 transition-all group"
              >
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                  {creator.profile_image ? (
                    <img src={creator.profile_image} className="w-full h-full object-cover" />
                  ) : (
                    <User className="text-slate-400" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <p className="font-bold text-slate-800 dark:text-white truncate group-hover:text-indigo-500 transition-colors">{creator.name}</p>
                  <p className="text-xs text-slate-500 truncate">{creator.bio || 'Studio Creator'}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Works Results */}
      <div>
        <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-6">Content</h2>
        {results.works.length > 0 ? (
          <BentoGrid>
            {results.works.map((item) => (
              <BentoCard
                key={`${item.item_type || 'item'}-${item.id}`} 
                id={item.id} 
                title={item.title} 
                description={item.description}
                mediaType={item.mediaType} 
                imageUrl={item.imageUrl} 
                creator={item.creator} 
                creatorImage={item.creator_image}
                initialLikes={parseInt(item.total_likes) || 0} 
                initialIsLiked={parseInt(item.is_liked) > 0} 
                commentCount={parseInt(item.total_comments) || 0}
                itemType={item.item_type} 
                chapterCount={parseInt(item.chapter_count) || 0}
                showDescription={true} 
                showAvatar={true} 
                showActions={true}
                onClick={(id) => navigate(item.item_type === 'series' ? `/series/${id}` : `/content/${id}`)}
              />
            ))}
          </BentoGrid>
        ) : (
          <div className="w-full py-20 bg-slate-50 dark:bg-slate-900/30 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center text-center">
             <p className="text-slate-500 font-bold text-lg">No content found matching this query.</p>
          </div>
        )}
      </div>
    </div>
  );
}