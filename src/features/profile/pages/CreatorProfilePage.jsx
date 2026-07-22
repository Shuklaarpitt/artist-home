import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AtSign, Globe, Layers, X } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';
import BentoGrid from '../../../components/ui/BentoGrid';
import BentoCard from '../../../components/ui/BentoCard';

export default function CreatorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [works, setWorks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewImage, setViewImage] = useState(false);

  useEffect(() => {
    const fetchPublicProfile = async () => {
      try {
        const response = await apiClient.get(`/creator?id=${id}`);
        setProfileData(response.profile);
        
        // OPTIMIZATION: Match Home Feed Logic
        const rawWorks = response.works || [];
        const optimizedWorks = rawWorks.map(item => {
          // Default to media_path
          let finalImageUrl = item.media_path;

          // 1. Cloudinary video thumbnail hack
          if (item.mediaType?.includes('video') && finalImageUrl?.includes('cloudinary.com')) {
            finalImageUrl = finalImageUrl.replace(/\.(mp4|webm|ogg)$/i, '.jpg');
          }
          
          // 2. Override with explicit cover image if it exists (Podcasts/Stories)
          if (item.cover_image_path) {
            finalImageUrl = item.cover_image_path;
          }

          // Return the item with a unified imageUrl property for the BentoCard
          return { ...item, imageUrl: finalImageUrl };
        });

        setWorks(optimizedWorks);
      } catch (err) {
        setError(err.response?.data?.error || "Could not load creator profile.");
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchPublicProfile();
  }, [id]);

  // HELPER: Formats relative image paths into absolute AWS URLs
  const formatImageUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    
    const baseUrl = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'https://3-109-122-187.nip.io/backend';
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url;
    return `${baseUrl}/${cleanUrl}`;
  };

  if (isLoading) return <div className="p-12 text-center text-slate-500 dark:text-slate-400 font-bold animate-pulse">Loading creator profile...</div>;
  if (error) return <div className="p-12 text-center text-rose-500 font-bold">{error}</div>;
  if (!profileData) return null;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 transition-colors duration-300">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 mb-8 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors font-bold group">
        <div className="p-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 group-hover:scale-105 transition-transform"><ArrowLeft size={20} /></div>
        Back
      </button>

      {/* Public Identity Card */}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 md:p-12 shadow-sm border border-slate-100 dark:border-slate-800 mb-12 flex flex-col md:flex-row items-center md:items-start gap-8 transition-colors">
        
        <div 
          onClick={() => profileData.profile_image && setViewImage(true)}
          className={`w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shrink-0 overflow-hidden transition-all ${profileData.profile_image ? 'cursor-pointer hover:opacity-90' : ''}`}
        >
          {profileData.profile_image ? (
            <img src={formatImageUrl(profileData.profile_image)} alt={profileData.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-5xl md:text-6xl font-black text-white">{profileData.name?.charAt(0)?.toUpperCase()}</span>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight mb-4 transition-colors">{profileData.name}</h1>
          <div className="flex items-center justify-center md:justify-start gap-2 text-slate-500 dark:text-slate-400 font-bold mb-6">
            <Layers size={18} />
            <span>{works.length} Published Works</span>
          </div>
          
          {profileData.bio && (
            <p className="text-lg text-slate-600 dark:text-slate-300 font-medium whitespace-pre-wrap max-w-3xl mb-6 transition-colors">
              {profileData.bio}
            </p>
          )}

          {/* Public Social Links */}
          {(profileData.instagram || profileData.twitter) && (
            <div className="flex gap-4 justify-center md:justify-start pt-6 border-t border-slate-100 dark:border-slate-800 transition-colors">
              {profileData.instagram && (
                <a href={`https://instagram.com/${profileData.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400 rounded-xl font-bold hover:bg-pink-100 dark:hover:bg-pink-500/20 transition-colors">
                  <AtSign size={16} /> {profileData.instagram}
                </a>
              )}
              {profileData.twitter && (
                <a href={`https://twitter.com/${profileData.twitter.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-500/10 text-blue-500 dark:text-blue-400 rounded-xl font-bold hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors">
                  <Globe size={16} /> {profileData.twitter}
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-8 transition-colors">Portfolio</h2>
      
      {works.length === 0 ? (
        <div className="w-full h-64 bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-[2.5rem] flex items-center justify-center text-slate-400 dark:text-slate-500 font-bold text-lg transition-colors">
          No works published yet.
        </div>
      ) : (
        <BentoGrid>
          {works.map((work) => {
            // Fallback check just in case the backend IF statement misses something
            const isSeries = work.item_type === 'series' || work.mediaType?.startsWith('series');
            
            return (
              <BentoCard 
                key={work.id} 
                id={work.id}
                title={work.title} 
                description={work.description}
                imageUrl={formatImageUrl(work.imageUrl)} 
                mediaType={work.mediaType}
                creator={profileData.name}
                itemType={isSeries ? 'series' : 'content'}
                showDescription={false}
                showAvatar={false}
                showActions={false}
                // Dynamically route to /series or /content based on the data type
                onClick={(id) => navigate(isSeries ? `/series/${id}` : `/content/${id}`)}
              />
            );
          })}
        </BentoGrid>
      )}

      {/* --- IMAGE LIGHTBOX MODAL --- */}
      {viewImage && profileData.profile_image && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setViewImage(false)}>
          <div className="relative flex justify-center max-w-md w-full">
            <button onClick={() => setViewImage(false)} className="absolute -top-12 right-0 text-white/70 hover:text-white transition-colors">
              <X size={28} />
            </button>
            <img 
              src={formatImageUrl(profileData.profile_image)} 
              alt="Profile Enlarged" 
              className="w-full aspect-square object-cover rounded-[3rem] shadow-2xl border border-white/20" 
              onClick={(e) => e.stopPropagation()} 
            />
          </div>
        </div>
      )}

    </div>
  );
}