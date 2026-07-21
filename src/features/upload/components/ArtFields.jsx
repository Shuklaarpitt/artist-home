import React from 'react';
import { UploadCloud } from 'lucide-react';

export default function ArtFields() {
  return (
    <div className="w-full bg-slate-50 border-2 border-dashed border-slate-200 p-12 rounded-2xl shadow-inner flex flex-col items-center justify-center gap-3 hover:bg-slate-100/50 transition-colors cursor-pointer">
      <UploadCloud className="w-10 h-10 text-orange-400" />
      <div className="text-center">
        <span className="font-bold text-slate-700 block">Click to upload or drag and drop</span>
        <span className="text-sm text-slate-400 block">SVG, PNG, JPG or GIF (max. 10MB)</span>
      </div>
    </div>
  );
}
