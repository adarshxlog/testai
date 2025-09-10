import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { chatAPI, Chat, ChatMessage } from '../api/chat';

interface ChatContextType {
  chats: Chat[];
  currentChatId: string | null;
  currentMessages: ChatMessage[];
  isLoading: boolean;
  setCurrentChatId: (chatId: string | null) => void;
  createNewChat: (title?: string) => Promise<Chat>;
  loadChats: () => Promise<void>;
  loadChatMessages: (chatId: string) => Promise<void>;
  addMessage: (chatId: string, message: { sender: 'user' | 'bot'; content: string; metadata?: Record<string, any> }) => Promise<ChatMessage>;
  updateChatTitle: (chatId: string, title: string) => Promise<void>;
  deleteChat: (chatId: string) => Promise<void>;
  refreshCurrentChat: () => Promise<void>;
}

export const ChatContext = createContext<ChatContextType>({
  chats: [],
  currentChatId: null,
  currentMessages: [],
  isLoading: false,
  setCurrentChatId: () => {},
  createNewChat: async () => ({} as Chat),
  loadChats: async () => {},
  loadChatMessages: async () => {},
  addMessage: async () => ({} as ChatMessage),
  updateChatTitle: async () => {},
  deleteChat: async () => {},
  refreshCurrentChat: async () => {},
});

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(() => {
    return localStorage.getItem('currentChatId') || null;
  });
  const [currentMessages, setCurrentMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Save current chat ID to localStorage
  useEffect(() => {
    if (currentChatId) {
      localStorage.setItem('currentChatId', currentChatId);
    } else {
      localStorage.removeItem('currentChatId');
    }
  }, [currentChatId]);

  // Load chats on mount
  useEffect(() => {
    loadChats();
  }, []);

  // Load messages when current chat changes
  useEffect(() => {
    if (currentChatId) {
      loadChatMessages(currentChatId);
    } else {
      setCurrentMessages([]);
    }
  }, [currentChatId]);

  const loadChats = async () => {
    try {
      setIsLoading(true);
      const response = await chatAPI.getUserChats({ limit: 50 });
      setChats(response.data.chats);
    } catch (error) {
      console.error('Failed to load chats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadChatMessages = async (chatId: string) => {
    try {
      setIsLoading(true);
      const response = await chatAPI.getChatById(chatId);
      setCurrentMessages(response.data.messages || []);
    } catch (error) {
      console.error('Failed to load chat messages:', error);
      setCurrentMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

const createNewChat = async (): Promise<Chat> => {
  try {
    const formatTimestamp = (date) => {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    };
    const chatTitle = `Chat - ${formatTimestamp(new Date())}`;
    const response = await chatAPI.createChat(chatTitle);
    const newChat = response.data;
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChat.guid);
    
    return newChat;
  } catch (error) {
    console.error('Failed to create chat:', error);
    throw error;
  }
};

  const addMessage = async (
    chatId: string,
    message: { sender: 'user' | 'bot'; content: string; metadata?: Record<string, any> }
  ): Promise<ChatMessage> => {
    try {
      const response = await chatAPI.addMessage(chatId, message);
      const newMessage = response.data;
      
      // If this is the current chat, update messages
      if (chatId === currentChatId) {
        setCurrentMessages(prev => [...prev, newMessage]);
      }
      
      // Update chat's last activity
      await loadChats();
      
      return newMessage;
    } catch (error) {
      console.error('Failed to add message:', error);
      throw error;
    }
  };

  const updateChatTitle = async (chatId: string, title: string) => {
    try {
      await chatAPI.updateChat(chatId, title);
      setChats(prev => 
        prev.map(chat => 
          chat.guid === chatId ? { ...chat, title } : chat
        )
      );
    } catch (error) {
      console.error('Failed to update chat title:', error);
      throw error;
    }
  };

  const deleteChat = async (chatId: string) => {
    try {
      await chatAPI.deleteChat(chatId);
      setChats(prev => prev.filter(chat => chat.guid !== chatId));
      
      if (chatId === currentChatId) {
        const remainingChats = chats.filter(chat => chat.guid !== chatId);
        if (remainingChats.length > 0) {
          setCurrentChatId(remainingChats[0].guid);
        } else {
          setCurrentChatId(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete chat:', error);
      throw error;
    }
  };

  const refreshCurrentChat = async () => {
    if (currentChatId) {
      // Force reload from server
      setIsLoading(true);
      try {
        const response = await chatAPI.getChatById(currentChatId);
        setCurrentMessages(response.data.messages || []);
      } catch (error) {
        console.error('Failed to refresh chat messages:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <ChatContext.Provider value={{
      chats,
      currentChatId,
      currentMessages,
      isLoading,
      setCurrentChatId,
      createNewChat,
      loadChats,
      loadChatMessages,
      addMessage,
      updateChatTitle,
      deleteChat,
      refreshCurrentChat,
    }}>
      {children}
    </ChatContext.Provider>
  );
};