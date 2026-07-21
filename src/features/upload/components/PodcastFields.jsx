import React from 'react';
import { Mic } from 'lucide-react';

export default function PodcastFields() {
  return (
    <div className="w-full bg-slate-50 border-2 border-dashed border-slate-200 p-12 rounded-2xl shadow-inner flex flex-col items-center justify-center gap-3 hover:bg-slate-100/50 transition-colors cursor-pointer">
      <Mic className="w-10 h-10 text-blue-400" />
      <div className="text-center">
        <span className="font-bold text-slate-700 block">Upload Audio File</span>
        <span className="text-sm text-slate-400 block">MP3, WAV (max. 50MB)</span>
      </div>
    </div>
  );
}
