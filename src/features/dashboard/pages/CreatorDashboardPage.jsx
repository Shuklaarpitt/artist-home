import React, { useState, useEffect, useRef } from 'react';
import { Trash2, Edit3, AlertCircle, Sparkles, Video, Mic, FileText, X, Upload, Library, Settings, Loader2 } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';
import { useNavigate } from 'react-router-dom';
import TipDashboardPage from './TipDashboardPage';

export default function CreatorDashboardPage() {
  const [myWorks, setMyWorks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  // Modals
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null, title: '', itemType: 'content' });
  const [editModal, setEditModal] = useState({
    isOpen: false, id: null, title: '', description: '', mediaType: '', currentImage: '', newFile: null, newPreview: null, itemType: 'content'
  });
  
  // Manage Series State
  const [manageSeriesModal, setManageSeriesModal] = useState({ 
    isOpen: false, seriesItem: null, chapters: [], isLoading: false 
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await apiClient.get('/dashboard');
      setMyWorks(response || []);
    } catch (err) {
      setError('Failed to load your portfolio.');
    } finally {
      setIsLoading(false);
    }
  };

  const triggerDelete = (e, item) => {
    if (e) e.stopPropagation();
    setDeleteModal({ isOpen: true, id: item.id, title: item.title, itemType: item.item_type || 'content' });
  };

  const confirmDelete = async () => {
    try {
      await apiClient.post('/delete', { id: deleteModal.id, type: deleteModal.itemType });
      
      if (deleteModal.itemType === 'series') {
        setMyWorks(currentWorks => currentWorks.filter(work => !(work.id === deleteModal.id && work.item_type === 'series')));
        setManageSeriesModal({ isOpen: false, seriesItem: null, chapters: [], isLoading: false });
      } else {
        setMyWorks(currentWorks => currentWorks.filter(work => !(work.id === deleteModal.id && work.item_type === 'content')));
      }
      
      if (manageSeriesModal.isOpen && deleteModal.itemType === 'content') {
        setManageSeriesModal(prev => ({
          ...prev,
          chapters: prev.chapters.filter(ch => ch.id !== deleteModal.id)
        }));
      }

      setDeleteModal({ isOpen: false, id: null, title: '', itemType: 'content' });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to delete.");
    }
  };

  const triggerEditContent = (e, item) => {
    if (e) e.stopPropagation();
    setEditModal({
      isOpen: true, id: item.id, title: item.title, description: item.description, mediaType: item.mediaType, currentImage: item.imageUrl, newFile: null, newPreview: null, itemType: item.item_type || 'content'
    });
  };

  const triggerManageSeries = async (e, item) => {
    e.stopPropagation();
    setManageSeriesModal({ isOpen: true, seriesItem: item, chapters: [], isLoading: true });
    
    try {
      const response = await apiClient.get(`/get_series_chapters.php?series_id=${item.id}`);
      setManageSeriesModal(prev => ({ ...prev, chapters: response || [], isLoading: false }));
    } catch (err) {
      alert("Failed to load chapters.");
      setManageSeriesModal(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setEditModal(prev => ({ ...prev, newFile: file, newPreview: URL.createObjectURL(file) }));
    }
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append('id', editModal.id);
      formData.append('title', editModal.title);
      formData.append('description', editModal.description);
      formData.append('type', editModal.itemType); 
      if (editModal.newFile) formData.append('file', editModal.newFile);
      
      const response = await apiClient.post('/update', formData, { headers: { 'Content-Type': 'multipart/form-data' }});
      
      setMyWorks(currentWorks => currentWorks.map(work =>
        (work.id === editModal.id && work.item_type === editModal.itemType) 
          ? { ...work, title: editModal.title, description: editModal.description, imageUrl: response.newImageUrl || work.imageUrl } 
          : work
      ));

      if (manageSeriesModal.isOpen) {
        if (editModal.itemType === 'series' && manageSeriesModal.seriesItem?.id === editModal.id) {
           setManageSeriesModal(prev => ({
             ...prev,
             seriesItem: { ...prev.seriesItem, title: editModal.title, description: editModal.description, imageUrl: response.newImageUrl || prev.seriesItem.imageUrl }
           }));
        } else if (editModal.itemType === 'content') {
           setManageSeriesModal(prev => ({
             ...prev,
             chapters: prev.chapters.map(ch => 
               ch.id === editModal.id ? { ...ch, title: editModal.title, description: editModal.description } : ch
             )
           }));
        }
      }

      setEditModal({ isOpen: false, id: null, title: '', description: '', mediaType: '', currentImage: '', newFile: null, newPreview: null, itemType: 'content' });
    } catch (err) {
      alert(err.response?.data?.error || "Failed to update.");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <div className="w-full h-[80vh] flex flex-col items-center justify-center space-y-4"><Sparkles className="text-slate-400 dark:text-slate-600 animate-pulse" size={32} /><p className="text-slate-500 font-bold text-lg animate-pulse">Loading your studio...</p></div>;
  if (error) return <div className="w-full p-6 bg-rose-50 border-2 border-rose-100 rounded-3xl flex flex-col items-center justify-center text-rose-500 mt-10"><AlertCircle size={32} className="mb-2" /><p className="font-bold">{error}</p></div>;

  return (
    <div className="py-8 px-4 max-w-7xl mx-auto relative transition-colors duration-300">
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <span className="inline-block py-1.5 px-4 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black tracking-widest uppercase mb-4 border border-emerald-100 dark:border-emerald-500/20">Creator Studio</span>
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tight mb-2">Your Dashboard</h1>
        </div>
        <button onClick={() => navigate('/upload')} className="px-6 py-3 bg-slate-800 dark:bg-indigo-600 text-white font-bold rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all">
          + Create New Work
        </button>
      </div>

      {myWorks.length === 0 ? (
        <div className="w-full h-64 bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-[3rem] flex flex-col items-center justify-center text-slate-400">
          <p className="font-bold text-xl mb-2">Your studio is empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myWorks.map((item) => {
            const safeMediaType = item.mediaType?.toLowerCase() || '';
            const isVideo = safeMediaType.includes('video');
            const isPodcast = safeMediaType === 'podcast';
            const isDocument = safeMediaType === 'story' && item.item_type === 'content';
            const isSeries = item.item_type === 'series'; 
            const isImage = safeMediaType === 'art' || isSeries || ['novel', 'manga', 'poem', 'short_story'].includes(safeMediaType);
            
            let imageSrc = item.imageUrl ? (item.imageUrl.startsWith('http') ? item.imageUrl : `http://localhost:8080${item.imageUrl}`) : '';
            if (isVideo && imageSrc.includes('cloudinary.com')) imageSrc = imageSrc.replace(/\.(mp4|webm|ogg)$/i, '.jpg');

            // NEW: Safely extract the cover image path from the database payload
            const coverSrc = item.cover_image_path ? (item.cover_image_path.startsWith('http') ? item.cover_image_path : `http://localhost:8080${item.cover_image_path}`) : null;

            return (
              <div key={`${item.item_type}-${item.id}`} onClick={() => navigate(isSeries ? `/series/${item.id}` : `/content/${item.id}`)} className="cursor-pointer group relative flex flex-col bg-white dark:bg-slate-900 rounded-[2rem] p-3 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl dark:shadow-none hover:-translate-y-1 transition-all duration-300">
                <div className="relative w-full aspect-[4/3] rounded-[1.5rem] overflow-hidden bg-slate-100 dark:bg-[#0b0f19] flex items-center justify-center shrink-0">
                  {isImage && <img src={imageSrc} className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />}
                  {isVideo && <div className="absolute inset-0 bg-slate-900 flex items-center justify-center"><img src={imageSrc} className="absolute inset-0 w-full h-full object-cover opacity-60" /><Video className="text-white z-10 drop-shadow-md relative" size={40} /></div>}
                  
                  {/* NEW: Podcast Display Logic with Cover Support */}
                  {isPodcast && (
                    coverSrc ? (
                      <div className="absolute inset-0 bg-slate-900 flex items-center justify-center group-hover:scale-[1.03] transition-transform duration-500">
                        <img src={coverSrc} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Podcast Cover" />
                        <Mic className="text-white z-10 drop-shadow-md relative" size={48} />
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center group-hover:scale-[1.03] transition-transform duration-500">
                        <Mic className="text-indigo-400" size={56} />
                      </div>
                    )
                  )}

                  {isDocument && <div className="absolute inset-0 bg-slate-50 flex items-center justify-center"><FileText className="text-slate-300" size={56} /></div>}
                  
                  <div className="absolute top-3 left-3 z-20">
                    <span className="backdrop-blur-md bg-white/60 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest border border-white/20">
                      {safeMediaType.replace('-', ' ')}
                    </span>
                  </div>
                </div>

                <div className="mt-3 px-2 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate mb-1">{item.title}</h3>
                  
                  <div className="mt-auto pt-4 flex gap-2">
                    {isSeries ? (
                      <button onClick={(e) => triggerManageSeries(e, item)} className="flex-[2] flex items-center justify-center gap-2 p-2.5 rounded-xl bg-indigo-50 text-indigo-500 font-bold hover:bg-indigo-500 hover:text-white transition-colors">
                        <Settings size={16} /> Manage Series
                      </button>
                    ) : (
                      <button onClick={(e) => triggerEditContent(e, item)} className="flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-100 transition-colors">
                        <Edit3 size={16} /> Edit
                      </button>
                    )}
                    
                    <button onClick={(e) => triggerDelete(e, item)} className="flex-1 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-rose-50 text-rose-500 font-bold hover:bg-rose-500 hover:text-white transition-colors">
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* --- MANAGE SERIES MODAL --- */}
      {manageSeriesModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-2xl max-w-3xl w-full border border-slate-100 dark:border-slate-800 transition-colors max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-6 border-b pb-4 dark:border-slate-800">
              <div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white">Manage Series</h2>
                <p className="text-indigo-500 font-bold text-sm mt-1">{manageSeriesModal.seriesItem?.title}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => triggerEditContent(null, manageSeriesModal.seriesItem)} 
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 rounded-xl font-bold hover:bg-indigo-500 hover:text-white dark:hover:bg-indigo-500 dark:hover:text-white transition-colors text-sm"
                >
                  <Edit3 size={16} /> Edit Details
                </button>
                <button 
                  onClick={() => setManageSeriesModal({ isOpen: false, seriesItem: null, chapters: [], isLoading: false })} 
                  className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl hover:text-slate-700 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
              {manageSeriesModal.isLoading ? (
                <div className="py-12 flex flex-col items-center justify-center">
                  <Loader2 className="animate-spin text-indigo-500 mb-4" size={40} />
                  <p className="text-slate-500 font-bold">Loading chapters...</p>
                </div>
              ) : manageSeriesModal.chapters.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center">
                  <Library size={48} className="text-slate-300 dark:text-slate-700 mb-4" />
                  <h3 className="font-bold text-slate-600 dark:text-slate-400 mb-2">No Chapters Yet</h3>
                  <p className="text-sm text-slate-500">Go to "Create New Work" to add chapters to this series.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {manageSeriesModal.chapters.map((chapter, index) => (
                    <div key={chapter.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 font-black">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-white">{chapter.title}</h4>
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">ID: {chapter.id}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button onClick={(e) => triggerEditContent(e, chapter)} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-500 hover:text-indigo-500 shadow-sm transition-colors">
                          <Edit3 size={18} />
                        </button>
                        <button onClick={(e) => triggerDelete(e, chapter)} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-500 shadow-sm transition-colors">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- STANDARD CONTENT EDIT MODAL --- */}
      {editModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-2xl max-w-lg w-full border border-slate-100 dark:border-slate-800 my-8 transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white">
                {editModal.itemType === 'series' ? 'Edit Series Metadata' : 'Edit Work'}
              </h2>
              <button onClick={() => setEditModal({ isOpen: false })} className="p-2 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-700 rounded-xl transition-colors"><X size={20} /></button>
            </div>
            
            <form onSubmit={submitEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">Title</label>
                <input type="text" value={editModal.title} onChange={(e) => setEditModal({ ...editModal, title: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-bold text-slate-700 dark:text-white transition-colors" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">Description / Synopsis</label>
                <textarea rows="3" value={editModal.description} onChange={(e) => setEditModal({ ...editModal, description: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-medium text-slate-600 dark:text-slate-300 resize-none transition-colors" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-2">Replace File (Optional)</label>
                <input type="file" ref={fileInputRef} onChange={handleEditFileChange} className="hidden" accept={editModal.mediaType === 'art' || editModal.itemType === 'series' ? 'image/*' : editModal.mediaType?.includes('video') ? 'video/mp4,video/webm' : editModal.mediaType === 'podcast' ? 'audio/*' : '.pdf,.doc,.txt'} />
                
                <div 
                  onClick={() => fileInputRef.current.click()} 
                  className="w-full h-32 bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group overflow-hidden relative"
                >
                  {editModal.newPreview ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 font-bold transition-colors">
                      <Sparkles className="mr-2" size={20} /> New file selected ready to save
                    </div>
                  ) : (
                    <>
                      <Upload className="text-slate-400 dark:text-slate-500 mb-2 group-hover:scale-110 transition-transform" size={24} />
                      <p className="font-bold text-slate-500 dark:text-slate-400 text-sm">Click to replace {editModal.itemType === 'series' ? 'Cover Image' : editModal.mediaType}</p>
                    </>
                  )}
                </div>
              </div>
              
              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setEditModal({ isOpen: false })} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 transition-colors">Discard</button>
                <button type="submit" disabled={isUpdating} className="flex-1 py-4 bg-indigo-500 text-white font-bold rounded-2xl shadow-lg hover:bg-indigo-600 transition-colors disabled:opacity-50">
                  {isUpdating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- SECURE DELETE CONFIRMATION MODAL --- */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 p-8 md:p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-slate-100 dark:border-slate-800 transition-colors">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 bg-rose-50 text-rose-500 rounded-2xl shadow-inner"><AlertCircle size={32} /></div>
              <div>
                <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Delete Work?</h2>
                <p className="text-rose-500 font-bold text-sm uppercase tracking-wider mt-1">Irreversible Action</p>
              </div>
            </div>
            
            <p className="text-slate-600 dark:text-slate-300 font-medium mb-8 leading-relaxed">
              Are you sure you want to permanently delete <span className="font-black text-slate-800 dark:text-white">"{deleteModal.title}"</span>? {deleteModal.itemType === 'series' ? 'This will delete the series and ALL chapters inside it.' : 'It will be immediately removed.'}
            </p>

            <div className="flex gap-4">
              <button onClick={() => setDeleteModal({ isOpen: false, id: null, title: '', itemType: 'content' })} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 transition-colors">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 py-4 bg-rose-500 text-white font-black rounded-2xl shadow-[0_8px_20px_rgba(244,63,94,0.3)] hover:bg-rose-600 transition-all">Confirm Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-12 transition-colors">
        <TipDashboardPage viewType="creator" />
      </div>
    </div>
  );
}