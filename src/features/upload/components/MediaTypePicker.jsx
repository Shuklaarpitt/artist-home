import React from 'react';
import { FileText, Image as ImageIcon, Mic } from 'lucide-react';

export default function MediaTypePicker({ selectedType, onSelect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <button 
        onClick={() => onSelect('story')}
        className={`p-4 rounded-3xl border transition-all flex flex-col items-center gap-2 ${
          selectedType === 'story' 
          ? 'bg-purple-50 border-purple-200 shadow-inner text-purple-700' 
          : 'bg-white/90 border-slate-100 shadow-[4px_4px_10px_rgba(0,0,0,0.03)] text-slate-500 hover:scale-[1.02]'
        }`}
      >
        <FileText className="w-8 h-8" />
        <span className="font-bold">Story</span>
      </button>

      <button 
        onClick={() => onSelect('art')}
        className={`p-4 rounded-3xl border transition-all flex flex-col items-center gap-2 ${
          selectedType === 'art' 
          ? 'bg-orange-50 border-orange-200 shadow-inner text-orange-700' 
          : 'bg-white/90 border-slate-100 shadow-[4px_4px_10px_rgba(0,0,0,0.03)] text-slate-500 hover:scale-[1.02]'
        }`}
      >
        <ImageIcon className="w-8 h-8" />
        <span className="font-bold">Art & Craft</span>
      </button>

      <button 
        onClick={() => onSelect('podcast')}
        className={`p-4 rounded-3xl border transition-all flex flex-col items-center gap-2 ${
          selectedType === 'podcast' 
          ? 'bg-blue-50 border-blue-200 shadow-inner text-blue-700' 
          : 'bg-white/90 border-slate-100 shadow-[4px_4px_10px_rgba(0,0,0,0.03)] text-slate-500 hover:scale-[1.02]'
        }`}
      >
        <Mic className="w-8 h-8" />
        <span className="font-bold">Podcast</span>
      </button>
    </div>
  );
}