
import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Conversation, Message } from '../types';
import { Role } from '../types';
import { streamChatResponse } from '../services/geminiService';

// FIX: Correctly type the setter to accept a value or an updater function.
const useLocalStorage = <T,>(key: string, initialValue: T): [T, (value: T | ((prevState: T) => T)) => void] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((prevState: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

export const useChatManager = () => {
  const [conversations, setConversations] = useLocalStorage<Conversation[]>('conversations', []);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!activeConversationId && conversations.length > 0) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  const activeConversation = useMemo(() => {
    return conversations.find(c => c.id === activeConversationId);
  }, [conversations, activeConversationId]);

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
  }, []);

  const createNewConversation = useCallback(() => {
    const newConversation: Conversation = {
      id: `conv-${Date.now()}`,
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversationId(newConversation.id);
  }, [setConversations]);

  const deleteConversation = useCallback((id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConversationId === id) {
      setActiveConversationId(conversations.length > 1 ? conversations[0].id : null);
    }
  }, [activeConversationId, conversations, setConversations]);
  
  const renameConversation = useCallback((id: string, newTitle: string) => {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, title: newTitle } : c));
  }, [setConversations]);

  const clearConversations = useCallback(() => {
    setConversations([]);
    setActiveConversationId(null);
  }, [setConversations]);

  const addMessage = useCallback((conversationId: string, message: Message) => {
    setConversations(prev => prev.map(c => 
      c.id === conversationId 
        ? { ...c, messages: [...c.messages, message] }
        : c
    ));
  }, [setConversations]);

  const updateMessage = useCallback((conversationId: string, messageId: string, updatedContent: string) => {
     setConversations(prev => prev.map(c => {
       if (c.id === conversationId) {
         return {
           ...c,
           messages: c.messages.map(m => m.id === messageId ? { ...m, content: m.content + updatedContent } : m)
         };
       }
       return c;
     }));
  }, [setConversations]);
  
  const sendMessage = useCallback(async (content: string) => {
    if (!activeConversationId) {
      createNewConversation();
      // Use a timeout to allow state to update before proceeding
      setTimeout(() => {
        // This is a simplified approach. A more robust solution might use useEffect.
        const newActiveId = window.localStorage.getItem('conversations') ? JSON.parse(window.localStorage.getItem('conversations')!)[0].id : null;
        if (newActiveId) {
          _sendMessage(newActiveId, content);
        }
      }, 100);
      return;
    }
    await _sendMessage(activeConversationId, content);
  }, [activeConversationId, createNewConversation]);

  const _sendMessage = async (conversationId: string, content: string) => {
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: Role.USER,
      content,
      timestamp: new Date().toISOString(),
    };
    addMessage(conversationId, userMessage);
    
    const modelMessageId = `msg-${Date.now()}-model`;
    const modelMessagePlaceholder: Message = {
      id: modelMessageId,
      role: Role.MODEL,
      content: '',
      timestamp: new Date().toISOString(),
    };
    addMessage(conversationId, modelMessagePlaceholder);

    setIsLoading(true);
    setError(null);
    
    try {
      const currentConversation = conversations.find(c => c.id === conversationId);
      const history = currentConversation ? currentConversation.messages.slice(0, -1) : []; // Exclude placeholder

      const stream = streamChatResponse(history, content);
      for await (const chunk of stream) {
        updateMessage(conversationId, modelMessageId, chunk);
      }
    } catch (e) {
      const err = e instanceof Error ? e : new Error('An unknown error occurred');
      setError(err);
      updateMessage(conversationId, modelMessageId, `Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    conversations,
    activeConversationId,
    activeConversation,
    isLoading,
    error,
    selectConversation,
    createNewConversation,
    deleteConversation,
    renameConversation,
    clearConversations,
    sendMessage,
  };
};
