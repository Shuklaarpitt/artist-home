import React from 'react';
import { CheckCircle } from 'lucide-react';
import StoryFields from './StoryFields';
import ArtFields from './ArtFields';
import PodcastFields from './PodcastFields';

export default function UploadForm({ mediaType }) {
  return (
    <div className="bg-white/90 border border-white/60 p-8 rounded-[2rem] shadow-[6px_6px_20px_rgba(0,0,0,0.04),inset_4px_4px_8px_rgba(255,255,255,0.8)] space-y-6">
      
      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Title</label>
        <input 
          type="text" 
          placeholder="Name your masterpiece..." 
          className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl shadow-inner focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all text-slate-800 font-medium"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">
          {mediaType === 'story' ? 'Manuscript' : mediaType === 'art' ? 'Visual Asset' : 'Audio File'}
        </label>
        
        {mediaType === 'story' && <StoryFields />}
        {mediaType === 'art' && <ArtFields />}
        {mediaType === 'podcast' && <PodcastFields />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Description</label>
          <textarea 
            rows="3"
            placeholder="Provide a brief context..."
            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl shadow-inner focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all text-slate-800 resize-none"
          ></textarea>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Tags</label>
          <input 
            type="text" 
            placeholder="e.g. fantasy, oilpainting, acoustic" 
            className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl shadow-inner focus:outline-none focus:ring-2 focus:ring-slate-200 transition-all text-slate-800"
          />
        </div>
      </div>

      <div className="pt-4 flex justify-end">
        <button className="flex items-center gap-2 bg-slate-800 text-white font-bold px-8 py-4 rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.15)] hover:scale-[1.02] active:scale-95 transition-all">
          <CheckCircle className="w-5 h-5" />
          <span>Publish Content</span>
        </button>
      </div>

    </div>
  );
}
