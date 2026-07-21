import { apiClient } from './client';

export const uploadService = {
  publishWork: async (data) => {
    const formData = new FormData();
    
    // Standard Fields
    formData.append('title', data.title);
    formData.append('description', data.description || '');
    formData.append('mediaType', data.mediaType);
    formData.append('tags', data.tags || 'new');
    formData.append('file', data.file);

    // NEW: Podcast Cover Art Field
    if (data.coverFile) formData.append('coverFile', data.coverFile);

    // Story Engine Fields
    if (data.storyMode) formData.append('storyMode', data.storyMode);
    if (data.seriesId) formData.append('seriesId', data.seriesId);
    if (data.chapterNumber) formData.append('chapterNumber', data.chapterNumber);
    if (data.subType) formData.append('subType', data.subType);

    const response = await apiClient.post('/upload.php', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response;
  }
};