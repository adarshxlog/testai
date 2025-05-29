import React, { createContext, useState, useEffect, ReactNode } from 'react';

interface Chat {
  id: string;
  title: string;
}

interface ChatContextType {
  chats: Chat[];
  currentChatId: string | null;
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  setCurrentChatId: React.Dispatch<React.SetStateAction<string | null>>;
  createNewChat: () => void;
  chatMessages: Record<string, Array<{ sender: string; text: string }>>;
  setChatMessages: React.Dispatch<React.SetStateAction<Record<string, Array<{ sender: string; text: string }>>>>;
  addMessage: (chatId: string, message: { sender: string; text: string }) => void;
  deleteChat: (chatId: string) => void;
}

export const ChatContext = createContext<ChatContextType>({
  chats: [],
  currentChatId: null,
  setChats: () => {},
  setCurrentChatId: () => {},
  createNewChat: () => {},
  chatMessages: {},
  setChatMessages: () => {},
  addMessage: () => {},
  deleteChat: () => {}
});

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [chats, setChats] = useState<Chat[]>(() => {
    const saved = localStorage.getItem('chatHistory');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentChatId, setCurrentChatId] = useState<string | null>(() => {
    const saved = localStorage.getItem('currentChatId');
    return saved || null;
  });
  
  const [chatMessages, setChatMessages] = useState<Record<string, Array<{ sender: string; text: string }>>>(() => {
    const saved = localStorage.getItem('chatMessages');
    return saved ? JSON.parse(saved) : {};
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('chatHistory', JSON.stringify(chats));
  }, [chats]);
  
  useEffect(() => {
    if (currentChatId) {
      localStorage.setItem('currentChatId', currentChatId);
    }
  }, [currentChatId]);
  
  useEffect(() => {
    localStorage.setItem('chatMessages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const createNewChat = () => {
    const newChat = {
      id: Date.now().toString(),
      title: `New Chat ${chats.length + 1}`,
    };
    setChats([newChat, ...chats]);
    setCurrentChatId(newChat.id);
  };
  
  const addMessage = (chatId: string, message: { sender: string; text: string }) => {
    // Add the message
    setChatMessages(prev => ({
      ...prev,
      [chatId]: [...(prev[chatId] || []), message]
    }));
    
    // If this is the first user message, update the chat title
    if (message.sender === 'user' && chatMessages[chatId]?.length === 0) {
      const title = message.text.length > 30 
        ? message.text.substring(0, 30) + '...' 
        : message.text;
      
      setChats(prevChats => 
        prevChats.map(chat => 
          chat.id === chatId ? { ...chat, title } : chat
        )
      );
    }
  };

  const deleteChat = (chatId: string) => {
    setChats(prevChats => prevChats.filter(chat => chat.id !== chatId));
    
    // Remove messages for this chat
    setChatMessages(prev => {
      const newMessages = { ...prev };
      delete newMessages[chatId];
      return newMessages;
    });
    
    // If deleted chat was current, select another chat or create new
    if (chatId === currentChatId) {
      if (chats.length > 1) {
        // Find the next available chat
        const remainingChats = chats.filter(chat => chat.id !== chatId);
        if (remainingChats.length > 0) {
          setCurrentChatId(remainingChats[0].id);
        } else {
          createNewChat();
        }
      } else {
        createNewChat();
      }
    }
  };

  return (
    <ChatContext.Provider value={{ 
      chats, 
      currentChatId, 
      setChats, 
      setCurrentChatId, 
      createNewChat,
      chatMessages,
      setChatMessages,
      addMessage,
      deleteChat
    }}>
      {children}
    </ChatContext.Provider>
  );
};