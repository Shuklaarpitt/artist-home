import React, { useState, useEffect, useRef } from 'react';
import { User, Shield, Camera, Save, AtSign, Globe, Type, X } from 'lucide-react';
import { apiClient } from '../../../lib/api/client';

export default function ProfileSettings() {
  const [userData, setUserData] = useState({ name: 'Loading...', role: 'user', profile_image: null });
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [viewImage, setViewImage] = useState(false); // Controls the Lightbox
  
  const [formData, setFormData] = useState({ name: '', bio: '', website: '', instagram: '', twitter: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('artist_auth_token');
    if (token) {
      try {
        const decoded = JSON.parse(atob(token));
        setUserData(prev => ({ ...prev, role: decoded.role || 'creator' }));
      } catch (e) {
        console.error('Failed to parse user token');
      }
    }
    
    const fetchProfile = async () => {
      try {
        const response = await apiClient.get('/update-profile');
        setUserData(prev => ({ ...prev, name: response.name, profile_image: response.profile_image }));
        setFormData({
          name: response.name || '',
          bio: response.bio || '',
          website: response.website || '',
          instagram: response.instagram || '',
          twitter: response.twitter || ''
        });
      } catch (error) {
        console.error('Failed to load profile data', error);
      }
    };

    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setIsEditing(true); 
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const payload = new FormData();
      Object.keys(formData).forEach(key => {
        if (formData[key]) payload.append(key, formData[key]);
      });
      
      if (imageFile) {
        payload.append('profile_image', imageFile);
      }

      const response = await apiClient.post('/update-profile', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUserData(prev => ({ 
        ...prev, 
        name: formData.name,
        profile_image: response.profile_image || prev.profile_image 
      }));
      
      setImageFile(null);
      setImagePreview(null);
      setIsEditing(false);
      
    } catch (error) {
      alert(error.response?.data?.error || "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const displayImage = imagePreview || userData.profile_image;

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-transparent pt-8 pb-16 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight mb-8 transition-colors">Account Settings</h1>
        
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-sm dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden transition-colors">
          <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 relative"></div>
          
          <div className="px-8 pb-8 md:px-12 md:pb-12 relative">
            <div className="flex justify-between items-end mb-8 -mt-16">
              
              {/* Avatar Box */}
              <div className="relative group">
                <div 
                  onClick={() => displayImage && setViewImage(true)}
                  className={`w-32 h-32 rounded-full bg-slate-800 dark:bg-slate-950 border-4 border-white dark:border-slate-900 flex items-center justify-center shadow-xl shrink-0 overflow-hidden transition-all ${displayImage ? 'cursor-pointer hover:opacity-90' : ''}`}
                >
                  {displayImage ? (
                    <img src={displayImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-5xl font-black text-white">{userData.name?.charAt(0)?.toUpperCase() || 'A'}</span>
                  )}
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  accept="image/*" 
                />
                <button 
                  onClick={() => fileInputRef.current.click()}
                  className="absolute bottom-0 right-0 p-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full shadow-lg dark:shadow-none border border-slate-100 dark:border-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors z-10"
                >
                  <Camera size={20} />
                </button>
              </div>
              
              <button 
                onClick={() => {
                  setIsEditing(!isEditing);
                  if (isEditing) {
                    setImageFile(null);
                    setImagePreview(null);
                  }
                }}
                className="px-6 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            <div className="mb-10">
              <h2 className="text-3xl font-black text-slate-800 dark:text-white transition-colors">{userData.name}</h2>
              <div className="flex gap-4 mt-3">
                <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-black uppercase tracking-wider rounded-full border border-indigo-100 dark:border-indigo-500/20 transition-colors">
                  <Shield size={14} /> Verified {userData.role}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">
                  <User size={14} /> Member since 2026
                </span>
              </div>
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-6 border-t border-slate-100 dark:border-slate-800 pt-8 animate-fade-in transition-colors">
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-2"><Type size={16}/> Display Name</label>
                  <input 
                    type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Enter your display name"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">Public Bio</label>
                  <textarea 
                    name="bio" value={formData.bio} onChange={handleInputChange} placeholder="Tell your audience about your creative process..." rows="4"
                    className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none transition-colors"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-2"><AtSign size={16}/> Instagram Username</label>
                    <input 
                      type="text" name="instagram" value={formData.instagram} onChange={handleInputChange} placeholder="@yourhandle"
                      className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2 flex items-center gap-2"><Globe size={16}/> Twitter/X Username</label>
                    <input 
                      type="text" name="twitter" value={formData.twitter} onChange={handleInputChange} placeholder="@yourhandle"
                      className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:focus:ring-indigo-500/50 font-medium text-slate-700 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <button type="submit" disabled={isSaving} className="flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 bg-slate-800 dark:bg-indigo-600 text-white font-bold rounded-2xl shadow-lg dark:shadow-none hover:bg-slate-700 dark:hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-50">
                    <Save size={20} /> {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="border-t border-slate-100 dark:border-slate-800 pt-8 transition-colors">
                {formData.bio ? (
                  <p className="text-slate-700 dark:text-slate-300 font-medium whitespace-pre-wrap transition-colors">{formData.bio}</p>
                ) : (
                  <p className="text-slate-500 dark:text-slate-400 font-medium italic transition-colors">Your public bio is currently empty. Click 'Edit Profile' to add your story and link your social accounts.</p>
                )}
                
                {(formData.instagram || formData.twitter) && (
                  <div className="flex gap-6 mt-8 pt-6 border-t border-slate-50 dark:border-slate-800/50 transition-colors">
                    {formData.instagram && (
                      <a href={`https://instagram.com/${formData.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-pink-600 dark:hover:text-pink-400 font-bold transition-colors">
                        <AtSign size={18} /> {formData.instagram}
                      </a>
                    )}
                    {formData.twitter && (
                      <a href={`https://twitter.com/${formData.twitter.replace('@', '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 font-bold transition-colors">
                        <Globe size={18} /> {formData.twitter}
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* --- IMAGE LIGHTBOX MODAL --- */}
        {viewImage && displayImage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setViewImage(false)}>
            <div className="relative flex justify-center max-w-md w-full">
              <button onClick={() => setViewImage(false)} className="absolute -top-12 right-0 text-white/70 hover:text-white transition-colors">
                <X size={28} />
              </button>
              <img 
                src={displayImage} 
                alt="Profile Enlarged" 
                className="w-full aspect-square object-cover rounded-[3rem] shadow-2xl border border-white/20" 
                onClick={(e) => e.stopPropagation()} 
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
}