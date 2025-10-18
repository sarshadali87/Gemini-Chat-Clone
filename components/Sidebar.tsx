import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { AddIcon, ChatBubbleIcon, ClearIcon, DeleteIcon, EditIcon, LogoutIcon, SaveIcon, SearchIcon } from './Icons';

// Mock UserButton from Clerk
const UserButton: React.FC<{ onSignOut: () => void }> = ({ onSignOut }) => {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    if (!user) return null;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center space-x-3 p-2 text-left text-sm hover:bg-gray-700/50 rounded-md transition-colors"
            >
                <img src={user.imageUrl} alt={user.name} className="h-8 w-8 rounded-full" />
                <span className="flex-1 truncate">{user.name}</span>
            </button>
            {isOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-full bg-gray-900 rounded-md shadow-lg z-10">
                    <button
                        onClick={onSignOut}
                        className="w-full flex items-center space-x-3 px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-700/50"
                    >
                        <div className="h-5 w-5"><LogoutIcon /></div>
                        <span>Log Out</span>
                    </button>
                </div>
            )}
        </div>
    );
};


const ConversationItem: React.FC<{ conversation: any; isActive: boolean; onSelect: (id: string) => void; onDelete: (id: string) => void; onRename: (id: string, title: string) => void; }> = ({ conversation, isActive, onSelect, onDelete, onRename }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(conversation.title);
    
    const handleRename = () => {
        if (title.trim()) {
            onRename(conversation.id, title.trim());
            setIsEditing(false);
        }
    };

    return (
        <a
            href="#"
            onClick={(e) => { e.preventDefault(); if (!isEditing) onSelect(conversation.id); }}
            className={`flex items-center p-3 my-1 text-sm rounded-md transition-colors group relative ${isActive ? 'bg-gray-700/80' : 'hover:bg-gray-800'}`}
        >
            <div className="h-5 w-5 mr-3"><ChatBubbleIcon /></div>
            {isEditing ? (
                <input 
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={handleRename}
                    onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                    className="flex-1 bg-transparent focus:outline-none"
                    autoFocus
                />
            ) : (
                <span className="flex-1 truncate">{conversation.title}</span>
            )}

            {isActive && !isEditing && (
                <div className="absolute right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setIsEditing(true)} className="p-1 hover:text-white"><div className="h-4 w-4"><EditIcon /></div></button>
                    <button onClick={() => onDelete(conversation.id)} className="p-1 hover:text-white"><div className="h-4 w-4"><DeleteIcon /></div></button>
                </div>
            )}
             {isEditing && (
                 <button onClick={handleRename} className="p-1 hover:text-white"><div className="h-4 w-4"><SaveIcon /></div></button>
             )}
        </a>
    );
}

const Sidebar: React.FC = () => {
    const { logout } = useAuth();
    const { conversations, activeConversationId, createNewConversation, selectConversation, deleteConversation, renameConversation, clearConversations } = useChat();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredConversations = conversations.filter(conv =>
        conv.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="w-64 bg-gpt-darker flex flex-col p-2">
            <div
                onClick={createNewConversation}
                className="flex items-center p-3 mb-2 text-sm rounded-md border border-gray-600 hover:bg-gray-800 cursor-pointer transition-colors"
            >
                <div className="h-5 w-5 mr-3"><AddIcon /></div>
                New Chat
            </div>
            
            <div className="relative mb-2">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <div className="h-5 w-5 text-gray-400"><SearchIcon /></div>
                </div>
                <input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gpt-dark border border-gray-600 rounded-md py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-gpt-accent"
                />
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
                {filteredConversations.map(conv => (
                    <ConversationItem 
                        key={conv.id}
                        conversation={conv}
                        isActive={conv.id === activeConversationId}
                        onSelect={selectConversation}
                        onDelete={deleteConversation}
                        onRename={renameConversation}
                    />
                ))}
            </div>

            <div className="border-t border-gray-700 pt-2">
                <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); if (window.confirm('Are you sure you want to clear all conversations?')) clearConversations(); }}
                    className="flex items-center p-3 text-sm hover:bg-gray-800 rounded-md transition-colors"
                >
                    <div className="h-5 w-5 mr-3"><ClearIcon /></div>
                    Clear Conversations
                </a>
                <UserButton onSignOut={logout} />
            </div>
        </div>
    );
};

export default Sidebar;