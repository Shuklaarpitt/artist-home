import { apiClient } from './client';
import { API_ENDPOINTS } from './config';

export const dashboardService = {
  getCreatorStats: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.DASHBOARD.CREATOR);
      return response;
    } catch (error) {
      console.error("Failed to fetch creator stats:", error);
      throw error;
    }
  },

  getAdminStats: async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.DASHBOARD.ADMIN);
      return response;
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
      throw error;
    }
  }
};