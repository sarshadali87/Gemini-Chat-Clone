
import React, { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import Message from './Message';
import InputBox from './InputBox';
import { GeminiIcon } from './Icons';

const ChatWindow: React.FC = () => {
  const { activeConversation, isLoading, sendMessage } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeConversation?.messages]);

  const handleSend = async (text: string) => {
    await sendMessage(text);
  };

  return (
    <div className="flex-1 flex flex-col bg-gpt-dark">
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-3xl mx-auto">
          {activeConversation && activeConversation.messages.length > 0 ? (
            <div>
              {activeConversation.messages.map((msg, index) => (
                 <Message key={msg.id} message={msg} isStreaming={isLoading && index === activeConversation.messages.length - 1} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <div className="w-16 h-16 mb-4"><GeminiIcon /></div>
                <h1 className="text-3xl font-semibold text-gray-200">Hello, Friend</h1>
                <p className="mt-2">How can I help you today?</p>
             </div>
          )}
        </div>
      </main>
      <footer className="p-4 md:p-6 bg-gpt-dark border-t border-gray-700/50">
        <div className="max-w-3xl mx-auto">
          <InputBox onSend={handleSend} isLoading={isLoading} />
          <p className="text-center text-xs text-gray-500 mt-3">
              Gemini may display inaccurate info, including about people, so double-check its responses.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ChatWindow;
