import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getAuthHeaders = () => ({
  Authorization: `${localStorage.getItem('token')}`,
  'Content-Type': 'application/json',
});

export const featureManagementAPI = {
  // Get all users with their features
  getUsersWithFeatures: async (params: {
    limit?: number;
    offset?: number;
    search?: string;
    filterBy?: string;
  }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/feature-management/users`, {
        headers: getAuthHeaders(),
        params,
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching users with features:", error);
      throw error;
    }
  },

  // Get all available hardcoded features
  getAllFeatures: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/feature-management/features`, {
        headers: getAuthHeaders(),
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching features:", error);
      throw error;
    }
  },

  // Update user feature status (single feature)
  updateUserFeature: async (data: {
    userId: string;
    featureId: string;
    isEnabled: boolean;
  }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/feature-management/user-feature`,
        data,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error("Error updating user feature:", error);
      throw error;
    }
  },

  // Bulk update user features
  bulkUpdateUserFeatures: async (userId: string, featureIds: string[]) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/feature-management/bulk-update/${userId}`,
        { featureIds },
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error("Error bulk updating user features:", error);
      throw error;
    }
  },

  // Delete users
  deleteUsers: async (userIds: string[]) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/feature-management/users`, {
        headers: getAuthHeaders(),
        data: { userIds },
      });
      return response.data;
    } catch (error) {
      console.error("Error deleting users:", error);
      throw error;
    }
  },

  // Get user features (for checking access)
  getUserFeatures: async (userId: string) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/feature-management/user-features/${userId}`,
        { headers: getAuthHeaders() }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching user features:", error);
      throw error;
    }
  },
};