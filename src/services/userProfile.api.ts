import apiClient from '@/utils/axiosInterceptor';

export interface UserProfile {
  guid: string;
  email: string;
  fullName: string;
  phone: string;
  department: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  passwordUpdatedAt: string;
}

export interface UpdateProfileData {
  fullName?: string;
  phone?: string;
  department?: string;
}

export interface UpdateEmailData {
  email: string;
  currentPassword: string;
}

export const userProfileAPI = {
  // Get user profile
  getUserProfile: async (): Promise<{ data: UserProfile }> => {
    try {
      const response = await apiClient.get('/auth/profile');
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  },

  // Update user profile
  updateUserProfile: async (data: UpdateProfileData): Promise<{ data: UserProfile; message: string }> => {
    try {
      const response = await apiClient.put('/auth/profile', data);
      return response.data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  // Update user email
  updateUserEmail: async (data: UpdateEmailData): Promise<{ data: { email: string; accessToken: string }; message: string }> => {
    try {
      const response = await apiClient.put('/auth/profile/email', data);
      return response.data;
    } catch (error) {
      console.error('Error updating user email:', error);
      throw error;
    }
  },

  // Delete user account
  deleteUserAccount: async (currentPassword: string): Promise<{ message: string }> => {
    try {
      const response = await apiClient.delete('/auth/profile', {
        data: { currentPassword }
      });
      return response.data;
    } catch (error) {
      console.error('Error deleting user account:', error);
      throw error;
    }
  },
};