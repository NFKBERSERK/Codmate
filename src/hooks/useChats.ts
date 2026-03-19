import { useState, useCallback, useEffect } from 'react';
import type { Chat, Message } from '@/types';

const STORAGE_KEY = 'codmate_chats';

function generateId(): string {
  return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function generateMessageId(): string {
  return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function createWelcomeMessage(): Message {
  return {
    id: generateMessageId(),
    role: 'assistant',
    content: 'Hello! I\'m Codmate, your AI coding assistant. How can I help you today?',
    timestamp: Date.now(),
  };
}

export function useChats() {
  const [chats, setChats] = useState<Chat[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
    }
    return [];
  });

  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  const createChat = useCallback((): string => {
    const newChat: Chat = {
      id: generateId(),
      title: 'New Chat',
      messages: [createWelcomeMessage()],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setChats((prev) => [newChat, ...prev]);
    setCurrentChatId(newChat.id);
    return newChat.id;
  }, []);

  const deleteChat = useCallback((chatId: string) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));
    if (currentChatId === chatId) {
      setCurrentChatId(null);
    }
  }, [currentChatId]);

  const renameChat = useCallback((chatId: string, newTitle: string) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, title: newTitle, updatedAt: Date.now() } : chat
      )
    );
  }, []);

  const sendMessage = useCallback(async (content: string): Promise<void> => {
    if (!currentChatId) return;

    const userMessage: Message = {
      id: generateMessageId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? { ...chat, messages: [...chat.messages, userMessage], updatedAt: Date.now() }
          : chat
      )
    );

    setIsGenerating(true);

    // Simulate AI response
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1500));

    const responses = [
      "I understand. Let me help you with that. Could you provide more context about what you're trying to achieve?",
      "That's an interesting problem. Here's how I'd approach it:\n\n1. First, identify the core issue\n2. Break it down into smaller steps\n3. Implement and test each part\n\nWould you like me to elaborate on any of these steps?",
      "I can definitely help with that! Based on your description, it sounds like you need to refactor the code for better maintainability. Here are some suggestions...",
      "Great question! The best practice here would be to use a modular approach. This makes your code more testable and easier to maintain in the long run.",
      "I see what you're aiming for. Let me provide a code example that demonstrates the solution:\n\n```javascript\nfunction optimizeCode(input) {\n  // Implementation here\n  return optimizedResult;\n}\n```\n\nDoes this approach work for your use case?",
    ];

    const assistantMessage: Message = {
      id: generateMessageId(),
      role: 'assistant',
      content: responses[Math.floor(Math.random() * responses.length)],
      timestamp: Date.now(),
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === currentChatId
          ? { ...chat, messages: [...chat.messages, assistantMessage], updatedAt: Date.now() }
          : chat
      )
    );

    // Update chat title based on first user message
    setChats((prev) =>
      prev.map((chat) => {
        if (chat.id === currentChatId && chat.title === 'New Chat' && chat.messages.length <= 2) {
          const title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
          return { ...chat, title };
        }
        return chat;
      })
    );

    setIsGenerating(false);
  }, [currentChatId]);

  const currentChat = chats.find((chat) => chat.id === currentChatId) || null;

  return {
    chats,
    currentChat,
    currentChatId,
    isGenerating,
    setCurrentChatId,
    createChat,
    deleteChat,
    renameChat,
    sendMessage,
  };
}
