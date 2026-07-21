import React from 'react';

export default function StoryFields() {
  return (
    <textarea 
      rows="8"
      placeholder="Start writing your story here..."
      className="w-full bg-slate-50 border border-slate-100 p-4 rounded-2xl shadow-inner focus:outline-none focus:ring-2 focus:ring-purple-200 transition-all text-slate-800 resize-none"
    ></textarea>
  );
}
