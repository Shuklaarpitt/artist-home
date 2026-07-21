import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen, User, Calendar, ChevronRight, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';

export default function SeriesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        const response = await apiClient.get(`/series.php?id=${id}`);
        setData(response);
      } catch (err) {
        setError('Failed to load this series.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSeries();
  }, [id]);

  if (isLoading) {
    return (
      <div className="w-full h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Sparkles className="text-slate-400 dark:text-slate-600 animate-pulse" size={32} />
        <p className="text-slate-500 font-bold animate-pulse">Loading series data...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-4xl mx-auto p-6 mt-10 bg-rose-50 dark:bg-rose-900/20 border-2 border-rose-100 dark:border-rose-900/50 rounded-3xl flex flex-col items-center text-rose-500">
        <AlertCircle size={32} className="mb-2" />
        <p className="font-bold">{error || 'Series not found.'}</p>
        <button onClick={() => navigate(-1)} className="mt-4 px-6 py-2 bg-rose-500 text-white rounded-xl font-bold">Go Back</button>
      </div>
    );
  }

  const { series, chapters } = data;
  const imageSrc = series.cover_image_url.startsWith('http') ? series.cover_image_url : `http://localhost:8080${series.cover_image_url}`;

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 transition-colors duration-300">
      
      {/* HEADER: Cover & Synopsis */}
      <div className="flex flex-col md:flex-row gap-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-6 shadow-sm dark:shadow-none mb-12">
        
        {/* Cover Image */}
        <div className="w-full md:w-1/3 shrink-0 relative aspect-[3/4] rounded-[1.5rem] overflow-hidden bg-slate-100 dark:bg-slate-950 border-4 border-white dark:border-slate-800 shadow-md dark:shadow-none">
          <img src={imageSrc} alt={series.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute top-4 left-4">
            <span className="bg-slate-900/80 backdrop-blur-md text-white text-xs font-black px-3 py-1.5 rounded-xl uppercase tracking-widest ring-1 ring-white/20">
              {series.sub_type}
            </span>
          </div>
        </div>

        {/* Series Details */}
        <div className="flex flex-col flex-1 py-2">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight mb-4">
            {series.title}
          </h1>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {series.creator_image ? (
                <img src={series.creator_image} className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <User size={16} className="text-slate-500" />
              )}
              <span className="font-bold text-sm text-slate-700 dark:text-slate-300">{series.creator}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <span className={`w-2 h-2 rounded-full ${series.status === 'ongoing' ? 'bg-emerald-500' : series.status === 'completed' ? 'bg-indigo-500' : 'bg-rose-500'}`}></span>
              <span className="font-bold text-sm text-slate-700 dark:text-slate-300 capitalize">{series.status}</span>
            </div>
          </div>

          <div className="p-5 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-800 flex-1">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider mb-2">Synopsis</h3>
            <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed whitespace-pre-wrap">
              {series.description || 'No synopsis provided.'}
            </p>
          </div>
        </div>
      </div>

      {/* CHAPTER INDEX */}
      <div>
        <div className="flex items-center justify-between mb-6 px-2">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white flex items-center gap-3">
            <BookOpen className="text-indigo-500" />
            Chapter Index
          </h2>
          <span className="font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-4 py-1.5 rounded-full text-sm">
            {chapters.length} {chapters.length === 1 ? 'Entry' : 'Entries'}
          </span>
        </div>

        {chapters.length > 0 ? (
          <div className="flex flex-col gap-3">
            {chapters.map((chapter) => (
              <div 
                key={chapter.id}
                onClick={() => navigate(`/content/${chapter.id}`)}
                className="group flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 rounded-2xl cursor-pointer hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:hover:shadow-[0_8px_30px_rgba(0,0,0,0.4)] transition-all active:scale-[0.99]"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-black rounded-xl group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 group-hover:text-indigo-500 transition-colors">
                    {chapter.chapter_number}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 dark:text-white group-hover:text-indigo-500 transition-colors">
                      {chapter.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs font-medium text-slate-400 mt-1">
                      <span className="flex items-center gap-1 uppercase"><ImageIcon size={12}/> {chapter.media_type.replace('-chapter', '')}</span>
                      <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(chapter.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="text-slate-300 dark:text-slate-700 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full py-16 bg-slate-50 dark:bg-slate-900/30 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800/80 flex flex-col items-center text-center">
            <BookOpen className="text-slate-300 dark:text-slate-700 mb-4" size={40} />
            <h3 className="text-xl font-black text-slate-700 dark:text-slate-400 mb-1">No Chapters Yet</h3>
            <p className="text-slate-500 font-medium">The creator hasn't published any chapters for this series.</p>
          </div>
        )}
      </div>

    </div>
  );
}