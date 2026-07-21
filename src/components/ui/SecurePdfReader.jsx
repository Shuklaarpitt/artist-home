import React, { useState } from 'react';
import { pdfjs, Document, Page } from 'react-pdf';
import { ChevronLeft, ChevronRight, AlertCircle, Loader2, Maximize2, X } from 'lucide-react';

import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set up the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function SecurePdfReader({ fileUrl }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages);
    setLoading(false);
  }

  function changePage(offset) {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  }

  // --- STATE 1: INLINE PREVIEW TEASER ---
  if (!isFullscreen) {
    return (
      <div 
        className="relative w-full max-w-2xl mx-auto rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center select-none group shadow-inner" 
        onContextMenu={(e) => e.preventDefault()}
      >
        <div className="max-h-[450px] overflow-hidden w-full flex justify-center bg-slate-200/30 dark:bg-black/30 pointer-events-none">
          <Document
            file={fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={<div className="p-20"><Loader2 className="animate-spin text-indigo-500" size={32} /></div>}
            error={<div className="p-20 text-rose-500"><AlertCircle size={32} /></div>}
          >
            <Page 
              pageNumber={1} 
              renderTextLayer={false} 
              renderAnnotationLayer={false}
              width={Math.min(window.innerWidth - 64, 600)} 
              // Added warm preview tone here too
              className="bg-[#F4EEDD] shadow-md sepia-[0.3] brightness-[0.95]"
            />
          </Document>
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-slate-100 via-slate-100/40 to-transparent dark:from-slate-900 dark:via-slate-900/40 flex flex-col justify-end items-center pb-10 transition-opacity">
          <button 
            onClick={() => setIsFullscreen(true)}
            className="flex items-center gap-2 px-8 py-4 bg-slate-900 dark:bg-indigo-600 text-white font-black rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.2)] hover:scale-105 active:scale-95 transition-all"
          >
            <Maximize2 size={20} />
            Enter Reading Mode
          </button>
        </div>
      </div>
    );
  }

  // --- STATE 2: FULLSCREEN THEATER MODE (Refined Reading Theme) ---
  return (
    <div 
      className="fixed inset-0 z-[100] bg-[#1a1c1e] flex flex-col select-none animate-fade-in"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Theater Top Header - Softer Dark Theme */}
      <div className="flex items-center justify-between w-full p-4 md:p-6 bg-[#25282b] border-b border-slate-700/50 shadow-sm">
        
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => changePage(-1)}
            className="p-3 rounded-xl bg-[#323639] text-slate-300 hover:text-white transition-all disabled:opacity-30"
          >
            <ChevronLeft size={24} />
          </button>
          
          <div className="px-6 py-2 bg-[#1a1c1e] rounded-xl border border-slate-700">
            <p className="font-bold text-slate-400 tracking-widest uppercase text-xs">
              Page {pageNumber || (numPages ? 1 : '--')} / {numPages || '--'}
            </p>
          </div>
          
          <button
            type="button"
            disabled={pageNumber >= numPages}
            onClick={() => changePage(1)}
            className="p-3 rounded-xl bg-[#323639] text-slate-300 hover:text-white transition-all disabled:opacity-30"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        <button 
          onClick={() => setIsFullscreen(false)} 
          className="px-6 py-3 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 hover:text-white transition-all"
        >
          Close
        </button>
      </div>

      {/* Main Document Render Area */}
      <div className="flex-1 overflow-y-auto w-full flex justify-center items-start pt-8 pb-24 px-4 custom-scrollbar">
        <div className="shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-sm overflow-hidden">
          <Document
            file={fileUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <div className="p-32 flex flex-col items-center">
                <Loader2 className="animate-spin text-slate-500 mb-4" size={48} />
                <p className="text-slate-500 font-bold tracking-widest">LOADING...</p>
              </div>
            }
            error={
              <div className="p-32 text-rose-500 flex flex-col items-center">
                <AlertCircle size={48} className="mb-4" />
                <p className="font-bold">Failed to load manuscript</p>
              </div>
            }
          >
            <Page 
              pageNumber={pageNumber} 
              renderTextLayer={false} 
              renderAnnotationLayer={false}
              width={Math.min(window.innerWidth - 32, 800)} 
              // WARM PAPER TONE APPLIED HERE
              className="bg-[#F4EEDD] shadow-2xl sepia-[0.3] brightness-[0.95]"
            />
          </Document>
        </div>
      </div>
    </div>
  );
}