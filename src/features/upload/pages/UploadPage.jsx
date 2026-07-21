import React, { useState, useEffect, useRef } from 'react';
import { Upload, Image as ImageIcon, FileText, Mic, Video, X, CheckCircle, AlertCircle, BookOpen, Layers } from 'lucide-react';
import { uploadService } from '../../../lib/api/uploadService';
import { apiClient } from '../../../lib/api/client';

export default function UploadPage() {
  const [mediaType, setMediaType] = useState('art');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  // Destination state specifically for video sorting
  const [videoDestination, setVideoDestination] = useState('art');

  // --- STORY ENGINE STATES ---
  const [storyMode, setStoryMode] = useState('standalone'); // 'standalone', 'new_series', 'new_chapter'
  const [subType, setSubType] = useState('short_story'); // 'novel', 'manga', 'poem', 'short_story'
  const [seriesList, setSeriesList] = useState([]);
  const [selectedSeries, setSelectedSeries] = useState('');
  const [chapterNumber, setChapterNumber] = useState('');

  // Main File State (Audio, Video, PDF, Art)
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  // Cover Image State (Specifically for Podcasts)
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const coverInputRef = useRef(null);

  // Fetch existing series when switching to Story mode
  useEffect(() => {
    if (mediaType === 'story') {
      const fetchSeries = async () => {
        try {
          const response = await apiClient.get('/dashboard');
          const series = (response || []).filter(item => item.item_type === 'series');
          setSeriesList(series);
        } catch (err) {
          console.error("Failed to load series for dropdown", err);
        }
      };
      fetchSeries();
    }
  }, [mediaType]);

  const handleTypeSwitch = (type) => {
    setMediaType(type);
    removeFile();
    removeCover();
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (mediaType === 'art' || mediaType === 'video' || (mediaType === 'story' && storyMode === 'new_series')) {
        setPreview(URL.createObjectURL(selectedFile));
      } else {
        setPreview(selectedFile.name);
      }
    }
  };

  const handleCoverChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setCoverFile(selectedFile);
      setCoverPreview(URL.createObjectURL(selectedFile));
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeCover = () => {
    setCoverFile(null);
    setCoverPreview(null);
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !file) {
      setStatus({ type: 'error', message: 'Title and Main File are required.' });
      return;
    }
    if (mediaType === 'story' && storyMode === 'new_chapter' && (!selectedSeries || !chapterNumber)) {
      setStatus({ type: 'error', message: 'Please select a series and enter a chapter number.' });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: '', message: '' });

    const finalMediaType = mediaType === 'video' ? `video-${videoDestination}` : mediaType;

    try {
      await uploadService.publishWork({
        title,
        description,
        mediaType: finalMediaType,
        tags: 'new',
        file,
        coverFile,
        // Story Engine Data
        storyMode: mediaType === 'story' ? storyMode : undefined,
        seriesId: mediaType === 'story' && storyMode === 'new_chapter' ? selectedSeries : undefined,
        chapterNumber: mediaType === 'story' && storyMode === 'new_chapter' ? chapterNumber : undefined,
        subType: mediaType === 'story' ? subType : undefined,
      });

      setStatus({ type: 'success', message: 'Successfully published to your portfolio!' });
      setTitle('');
      setDescription('');
      setChapterNumber('');
      removeFile();
      removeCover();
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to upload. Ensure your PHP server is running and file is within limits.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine dynamic accepted file types and UI text
  let acceptTypes = '*';
  let fileLabel = 'Main File';
  let fileLimitText = '';

  if (mediaType === 'art') { acceptTypes = 'image/*'; fileLabel = 'Artwork'; fileLimitText = 'Images up to 10MB'; }
  else if (mediaType === 'video') { acceptTypes = 'video/mp4,video/webm'; fileLabel = 'Video File'; fileLimitText = 'MP4/WebM Videos up to 100MB'; }
  else if (mediaType === 'podcast') { acceptTypes = 'audio/*'; fileLabel = 'Audio File'; fileLimitText = 'Audio files (MP3/WAV)'; }
  else if (mediaType === 'story') {
     if (storyMode === 'new_series') {
         acceptTypes = 'image/*'; fileLabel = 'Series Cover Art'; fileLimitText = 'High-quality cover image';
     } else {
         acceptTypes = '.pdf'; fileLabel = 'Manuscript (PDF)'; fileLimitText = 'PDF documents only';
     }
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 transition-colors duration-300">
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight transition-colors">Studio Upload</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium mt-2 transition-colors">Publish your latest work to the world.</p>
      </div>

      <div className="bg-white/80 dark:bg-slate-900/80 p-8 rounded-[2rem] shadow-sm dark:shadow-none border border-white/60 dark:border-slate-800 transition-colors">

        {status.message && (
          <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 font-bold transition-colors ${status.type === 'success' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20' : 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20'}`}>
            {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Media Type Selector */}
          <div className="flex gap-2 md:gap-4">
            {['art', 'story', 'podcast', 'video'].map((type) => (
              <button
                key={type} type="button" onClick={() => handleTypeSwitch(type)}
                className={`flex-1 flex flex-col md:flex-row items-center justify-center gap-2 p-3 md:p-4 rounded-2xl font-bold capitalize transition-all ${mediaType === type ? 'bg-slate-800 dark:bg-indigo-500 text-white shadow-lg scale-105 border border-transparent' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 shadow-inner dark:shadow-none border border-transparent dark:border-slate-700'}`}
              >
                {type === 'art' && <ImageIcon size={20} />}
                {type === 'story' && <FileText size={20} />}
                {type === 'podcast' && <Mic size={20} />}
                {type === 'video' && <Video size={20} />}
                <span className="hidden md:inline">{type === 'podcast' ? 'Music & Podcast' : type}</span>
              </button>
            ))}
          </div>

          {/* STORY ENGINE CONTROLS */}
          {mediaType === 'story' && (
            <div className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 animate-fade-in space-y-4">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Story Format</label>
              <div className="flex flex-col sm:flex-row gap-3">
                <button type="button" onClick={() => { setStoryMode('standalone'); setSubType('short_story'); removeFile(); }} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-colors ${storyMode === 'standalone' ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-200 dark:border-indigo-500/50 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-500'}`}>
                  <FileText size={18} /> Standalone
                </button>
                <button type="button" onClick={() => { setStoryMode('new_series'); setSubType('novel'); removeFile(); }} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-colors ${storyMode === 'new_series' ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-200 dark:border-indigo-500/50 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-500'}`}>
                  <BookOpen size={18} /> Create Series
                </button>
                <button type="button" onClick={() => { setStoryMode('new_chapter'); removeFile(); }} className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border font-bold transition-colors ${storyMode === 'new_chapter' ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-200 dark:border-indigo-500/50 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-500'}`}>
                  <Layers size={18} /> Add Chapter
                </button>
              </div>

              {/* SubType Logic based on Mode */}
              {storyMode === 'standalone' && (
                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold"><input type="radio" checked={subType === 'short_story'} onChange={() => setSubType('short_story')} className="text-indigo-500" /> Short Story</label>
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold"><input type="radio" checked={subType === 'poem'} onChange={() => setSubType('poem')} className="text-indigo-500" /> Poem</label>
                </div>
              )}
              {storyMode === 'new_series' && (
                <div className="flex gap-4 pt-2">
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold"><input type="radio" checked={subType === 'novel'} onChange={() => setSubType('novel')} className="text-indigo-500" /> Novel</label>
                  <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-bold"><input type="radio" checked={subType === 'manga'} onChange={() => setSubType('manga')} className="text-indigo-500" /> Manga / Comic</label>
                </div>
              )}

              {/* Chapter Details */}
              {storyMode === 'new_chapter' && (
                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <select value={selectedSeries} onChange={(e) => {
                    setSelectedSeries(e.target.value);
                    const series = seriesList.find(s => s.id == e.target.value);
                    if (series) setSubType(series.mediaType.replace('series-', '')); // Inherit subtype from parent
                  }} className="flex-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-3 rounded-xl font-bold text-slate-700 dark:text-white">
                    <option value="">-- Select Parent Series --</option>
                    {seriesList.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                  </select>
                  <input type="number" placeholder="Ch. Number" value={chapterNumber} onChange={(e) => setChapterNumber(e.target.value)} className="w-full sm:w-32 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-3 rounded-xl font-bold text-slate-700 dark:text-white placeholder:text-slate-400" />
                </div>
              )}
            </div>
          )}

          {/* DESTINATION SELECTOR FOR VIDEOS */}
          {mediaType === 'video' && (
            <div className="p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 animate-fade-in">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">Where should this video be published?</label>
              <div className="flex flex-col sm:flex-row gap-4">
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex-1 border border-slate-200 dark:border-slate-700">
                  <input type="radio" value="art" checked={videoDestination === 'art'} onChange={() => setVideoDestination('art')} className="w-5 h-5 text-indigo-600 focus:ring-indigo-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-300">Visual Art Section</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors flex-1 border border-slate-200 dark:border-slate-700">
                  <input type="radio" value="podcast" checked={videoDestination === 'podcast'} onChange={() => setVideoDestination('podcast')} className="w-5 h-5 text-teal-600 focus:ring-teal-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-300">Music & Podcast Section</span>
                </label>
              </div>
            </div>
          )}

          {/* Text Inputs */}
          <div className="space-y-4">
            <input type="text" placeholder={storyMode === 'new_chapter' ? "Chapter Title" : "Title of your work"} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl shadow-inner dark:shadow-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-bold text-slate-700 dark:text-white text-lg placeholder:text-slate-400" />
            <textarea placeholder="Describe your process or the story behind this piece..." rows="4" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl shadow-inner dark:shadow-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all font-medium text-slate-600 dark:text-slate-300 resize-none placeholder:text-slate-400" />
          </div>

          {/* MAIN UPLOAD ZONE */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">{fileLabel}</label>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept={acceptTypes} />

            {preview ? (
              <div className="relative rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-950/50 border-[3px] border-white dark:border-slate-800 shadow-lg p-2 transition-colors">
                <button type="button" onClick={removeFile} className="absolute top-4 right-4 bg-white/90 p-2 rounded-xl text-rose-500 hover:bg-rose-50 hover:scale-105 shadow-md z-10"><X size={20} /></button>
                {mediaType === 'art' || (mediaType === 'story' && storyMode === 'new_series') ? (
                  <img src={preview} alt="Preview" className="w-full h-64 object-contain rounded-2xl bg-neutral-100 dark:bg-slate-900" />
                ) : mediaType === 'video' ? (
                  <video src={preview} controls className="w-full h-64 object-cover rounded-2xl bg-black" />
                ) : (
                  <div className="w-full h-64 flex flex-col items-center justify-center text-slate-500 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                    {mediaType === 'podcast' ? <Mic size={48} className="mb-4 text-indigo-400" /> : <FileText size={48} className="mb-4 text-slate-400" />}
                    <p className="font-bold">{preview}</p>
                  </div>
                )}
              </div>
            ) : (
              <div onClick={() => fileInputRef.current.click()} className="w-full h-64 bg-slate-50 dark:bg-slate-900/30 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all group">
                <div className="p-4 bg-white dark:bg-slate-800 rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform"><Upload className="text-slate-400" size={32} /></div>
                <p className="font-bold text-slate-600 dark:text-slate-300">Click to browse your files</p>
                <p className="text-sm font-medium text-slate-400 mt-1">{fileLimitText}</p>
              </div>
            )}
          </div>

          {/* SECONDARY UPLOAD ZONE (PODCAST COVER) */}
          {mediaType === 'podcast' && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Cover Art (Image)</label>
              <input type="file" ref={coverInputRef} onChange={handleCoverChange} className="hidden" accept="image/*" />
              {coverPreview ? (
                <div className="relative rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-950/50 border-[3px] border-white dark:border-slate-800 shadow-lg p-2 transition-colors">
                  <button type="button" onClick={removeCover} className="absolute top-4 right-4 bg-white/90 p-2 rounded-xl text-rose-500 hover:bg-rose-50 hover:scale-105 shadow-md z-10"><X size={20} /></button>
                  <img src={coverPreview} alt="Cover Preview" className="w-full h-48 object-contain rounded-2xl bg-neutral-100 dark:bg-slate-900" />
                </div>
              ) : (
                <div onClick={() => coverInputRef.current.click()} className="w-full h-32 bg-indigo-50/50 dark:bg-indigo-900/10 border-2 border-dashed border-indigo-200 dark:border-indigo-800/50 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all group">
                  <ImageIcon className="text-indigo-400 mb-2 group-hover:scale-110 transition-transform" size={24} />
                  <p className="font-bold text-indigo-700 dark:text-indigo-400">Add a catchy cover image</p>
                </div>
              )}
            </div>
          )}

          <button type="submit" disabled={isSubmitting || !file || !title} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-slate-800 to-slate-700 dark:from-indigo-500 dark:to-indigo-600 text-white font-bold py-4 rounded-2xl shadow-[0_8px_16px_rgba(0,0,0,0.2)] hover:scale-[1.01] active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed mt-4">
            {isSubmitting ? 'Uploading...' : 'Publish to Feed'}
          </button>
        </form>
      </div>
    </div>
  );
}