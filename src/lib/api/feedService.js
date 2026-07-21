import { apiClient } from './client';
import { API_ENDPOINTS } from './config';

export const feedService = {
  // Fetch the main grid of artwork/stories
  getFreshPress: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.FEED);
      return response;
    } catch (error) {
      console.error("Failed to fetch Fresh Press feed:", error);
      throw error;
    }
  },
  
  // Fetch a single piece of content by its ID
  getContentById: async (id) => {
    try {
      const response = await apiClient.get(`${API_ENDPOINTS.FEED}/${id}`);
      return response;
    } catch (error) {
      console.error(`Failed to fetch content ${id}:`, error);
      throw error;
    }
  }
};
