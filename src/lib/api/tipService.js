import { apiClient } from './client';
import { API_ENDPOINTS } from './config';

export const tipService = {
  sendTip: async (creatorId, amount, message) => {
    try {
      const payload = {
        creatorId,
        amount: parseFloat(amount),
        message: message || ''
      };

      const response = await apiClient.post(API_ENDPOINTS.TIPS, payload);
      return response;
    } catch (error) {
      console.error("Failed to process tip:", error);
      throw error;
    }
  }
};
