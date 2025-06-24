import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface Chat {
  guid: string;
  title: string;
  userId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  messages?: ChatMessage[];
}

export interface ChatMessage {
  guid: string;
  chatId: string;
  sender: 'user' | 'bot';
  content: string;
  metadata?: Record<string, any>;
  messageOrder: number;
  createdAt: string;
  favorites?: FavoriteMessage[];
}

export interface FavoriteMessage {
  guid: string;
  messageId: string;
  userId: string;
  createdAt: string;
}

export interface ChatFeedback {
  guid: string;
  messageId: string;
  userId: string;
  feedbackType: string;
  comment?: string;
  userMessage?: string;
  botMessage?: string;
}

export interface GeneralFeedback {
  guid: string;
  userId: string;
  chatName: string;
  feedbackType: string;
  message: string;
  priority: string;
  status: string;
}

export interface FavoriteConversation {
  guid: string;
  userMessageId: string;
  botMessageId: string;
  userId: string;
  createdAt: string;
  userMessage: ChatMessage;
  botMessage: ChatMessage;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    Authorization: token,
    'Content-Type': 'application/json',
  };
};

export const chatAPI = {
  // Chat operations
  createChat: async (title: string): Promise<{ data: Chat }> => {
    const response = await axios.post(
      `${API_BASE_URL}/chat`,
      { title },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  getUserChats: async (params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ data: { chats: Chat[]; total: number; limit: number; offset: number } }> => {
    const response = await axios.get(`${API_BASE_URL}/chat`, {
      headers: getAuthHeaders(),
      params,
    });
    return response.data;
  },

  getChatById: async (chatId: string): Promise<{ data: Chat }> => {
    const response = await axios.get(`${API_BASE_URL}/chat/${chatId}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  updateChat: async (chatId: string, title: string): Promise<{ data: Chat }> => {
    const response = await axios.put(
      `${API_BASE_URL}/chat/${chatId}`,
      { title },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  deleteChat: async (chatId: string): Promise<{ message: string }> => {
    const response = await axios.delete(`${API_BASE_URL}/chat/${chatId}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  // Message operations
  addMessage: async (
    chatId: string,
    message: {
      sender: 'user' | 'bot';
      content: string;
      metadata?: Record<string, any>;
    }
  ): Promise<{ data: ChatMessage }> => {
    const response = await axios.post(
      `${API_BASE_URL}/chat/${chatId}/messages`,
      message,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  updateMessage: async (
    messageId: string,
    message: {
      content?: string;
      metadata?: Record<string, any>;
    }
  ): Promise<{ data: ChatMessage }> => {
    const response = await axios.put(
      `${API_BASE_URL}/chat/messages/${messageId}`,
      message,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // Feedback operations
  createChatFeedback: async (feedback: {
    messageId: string;
    feedbackType: string;
    comment?: string;
    userMessage?: string;
    botMessage?: string;
  }): Promise<{ data: ChatFeedback }> => {
    const response = await axios.post(
      `${API_BASE_URL}/chat/feedback/chat`,
      feedback,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  createGeneralFeedback: async (feedback: {
    chatName: string;
    feedbackType: string;
    message: string;
    priority?: string;
  }): Promise<{ data: GeneralFeedback }> => {
    const response = await axios.post(
      `${API_BASE_URL}/chat/feedback/general`,
      feedback,
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  // Favorite operations
  toggleFavorite: async (messageId: string): Promise<{ data: { isFavorite: boolean } }> => {
    const response = await axios.post(
      `${API_BASE_URL}/chat/favorites/toggle`,
      { messageId },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  getFavoriteMessages: async (): Promise<{ data: FavoriteMessage[] }> => {
    const response = await axios.get(`${API_BASE_URL}/chat/favorites/messages`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  toggleConversationFavorite: async (userMessageId: string, botMessageId: string): Promise<{ data: { isFavorite: boolean } }> => {
    const response = await axios.post(
      `${API_BASE_URL}/chat/favorites/toggle-conversation`,
      { userMessageId, botMessageId },
      { headers: getAuthHeaders() }
    );
    return response.data;
  },

  getFavoriteConversations: async (): Promise<{ data: FavoriteConversation[] }> => {
    const response = await axios.get(`${API_BASE_URL}/chat/favorites/conversations`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  },

  getLikedMessages: async (chatId: string): Promise<{ data: ChatFeedback[] }> => {
    const response = await axios.get(
      `${API_BASE_URL}/chat/feedback/chat/${chatId}`,
      { 
        headers: getAuthHeaders(),
        params: { feedbackType: 'other' }
      }
    );
    return response.data;
  },
};