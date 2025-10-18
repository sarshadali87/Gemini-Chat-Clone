
import React from 'react';
import type { Message as MessageType } from '../types';
import { Role } from '../types';
import { UserIcon, GeminiIcon } from './Icons';
import { useAuth } from '../context/AuthContext';

interface MessageProps {
  message: MessageType;
  isStreaming: boolean;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-1">
        <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
    </div>
);

const Message: React.FC<MessageProps> = ({ message, isStreaming }) => {
  const { user } = useAuth();
  const isUser = message.role === Role.USER;

  const avatar = isUser ? (
    <img src={user?.imageUrl} alt="User" className="h-8 w-8 rounded-full" />
  ) : (
    <div className="h-8 w-8 rounded-full bg-gpt-accent flex items-center justify-center text-white">
        <GeminiIcon />
    </div>
  );

  return (
    <div className={`py-6 px-4 ${!isUser ? 'bg-gpt-gray' : ''}`}>
      <div className="max-w-3xl mx-auto flex space-x-4">
        <div className="flex-shrink-0">{avatar}</div>
        <div className="flex-1 prose prose-invert prose-p:my-0 prose-pre:bg-gpt-darker">
          {isStreaming && message.content.length === 0 ? <TypingIndicator /> : <div dangerouslySetInnerHTML={{ __html: message.content.replace(/\n/g, '<br />') }} />}
        </div>
      </div>
    </div>
  );
};

export default Message;
