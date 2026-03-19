import { useState } from 'react';
import { 
  Plus, 
  MessageSquare, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  LogOut, 
  User, 
  ChevronLeft,
  Menu
} from 'lucide-react';
import type { Chat, User as UserType } from '@/types';

interface SidebarProps {
  chats: Chat[];
  currentChatId: string | null;
  user: UserType | null;
  isOpen: boolean;
  onToggle: () => void;
  onCreateChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onRenameChat: (chatId: string, newTitle: string) => void;
  onLogout: () => void;
}

export function Sidebar({
  chats,
  currentChatId,
  user,
  isOpen,
  onToggle,
  onCreateChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onLogout,
}: SidebarProps) {
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const handleStartEdit = (chat: Chat, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingChatId(chat.id);
    setEditTitle(chat.title);
  };

  const handleSaveEdit = (chatId: string) => {
    if (editTitle.trim()) {
      onRenameChat(chatId, editTitle.trim());
    }
    setEditingChatId(null);
    setEditTitle('');
  };

  const handleCancelEdit = () => {
    setEditingChatId(null);
    setEditTitle('');
  };

  const handleDelete = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onDeleteChat(chatId);
  };

  const groupedChats = chats.reduce((groups, chat) => {
    const date = new Date(chat.updatedAt);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    let group = 'Older';
    if (diffDays === 0) group = 'Today';
    else if (diffDays === 1) group = 'Yesterday';
    else if (diffDays < 7) group = 'Previous 7 Days';
    else if (diffDays < 30) group = 'Previous 30 Days';
    
    if (!groups[group]) groups[group] = [];
    groups[group].push(chat);
    return groups;
  }, {} as Record<string, Chat[]>);

  const groupOrder = ['Today', 'Yesterday', 'Previous 7 Days', 'Previous 30 Days', 'Older'];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 lg:hidden btn-secondary p-2"
        aria-label={isOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        <Menu size={20} />
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 sidebar flex flex-col transition-all duration-300 ease-out ${
          isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full lg:w-0 lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full min-w-[18rem]">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#B6FF2E] flex items-center justify-center">
                <span className="text-[#0B0B0D] font-semibold text-sm">C</span>
              </div>
              <span className="font-heading text-lg font-medium tracking-tight">Codmate</span>
            </div>
            <button
              onClick={onToggle}
              className="lg:hidden p-1.5 rounded-lg hover:bg-white/5 transition-colors"
              aria-label="Close sidebar"
            >
              <ChevronLeft size={18} className="text-[#A1A1AA]" />
            </button>
          </div>

          {/* New Chat Button */}
          <div className="p-3">
            <button
              onClick={onCreateChat}
              className="w-full btn-secondary flex items-center justify-center gap-2 py-2.5 text-sm font-medium"
            >
              <Plus size={16} />
              New Chat
            </button>
          </div>

          {/* Chat History */}
          <div className="flex-1 overflow-y-auto px-2 pb-2">
            {chats.length === 0 ? (
              <div className="text-center py-8 text-[#A1A1AA] text-sm">
                No chats yet.<br />Start a new conversation!
              </div>
            ) : (
              groupOrder.map((group) => {
                const groupChats = groupedChats[group];
                if (!groupChats || groupChats.length === 0) return null;

                return (
                  <div key={group} className="mb-3">
                    <div className="px-3 py-1.5 text-xs font-medium text-[#A1A1AA] uppercase tracking-wider">
                      {group}
                    </div>
                    {groupChats.map((chat) => (
                      <div
                        key={chat.id}
                        onClick={() => onSelectChat(chat.id)}
                        className={`chat-item group flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer mb-0.5 ${
                          currentChatId === chat.id ? 'active' : ''
                        }`}
                      >
                        <MessageSquare size={14} className="text-[#A1A1AA] flex-shrink-0" />
                        
                        {editingChatId === chat.id ? (
                          <div className="flex-1 flex items-center gap-1">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEdit(chat.id);
                                if (e.key === 'Escape') handleCancelEdit();
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 bg-[#0B0B0D] border border-white/10 rounded px-2 py-1 text-sm focus:outline-none focus:border-[#B6FF2E]"
                              autoFocus
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSaveEdit(chat.id);
                              }}
                              className="p-1 hover:bg-white/10 rounded"
                            >
                              <Check size={12} className="text-[#B6FF2E]" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCancelEdit();
                              }}
                              className="p-1 hover:bg-white/10 rounded"
                            >
                              <X size={12} className="text-[#A1A1AA]" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <span className="flex-1 text-sm truncate text-[#F4F4F5]">
                              {chat.title}
                            </span>
                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => handleStartEdit(chat, e)}
                                className="p-1 hover:bg-white/10 rounded"
                              >
                                <Edit2 size={12} className="text-[#A1A1AA]" />
                              </button>
                              <button
                                onClick={(e) => handleDelete(chat.id, e)}
                                className="p-1 hover:bg-white/10 rounded"
                              >
                                <Trash2 size={12} className="text-[#A1A1AA]" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })
            )}
          </div>

          {/* User Section */}
          <div className="border-t border-white/5 p-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6FF2E] to-[#8BC34A] flex items-center justify-center">
                  <span className="text-[#0B0B0D] font-medium text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{user.name}</div>
                  <div className="text-xs text-[#A1A1AA] truncate">{user.email}</div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                  title="Log out"
                >
                  <LogOut size={16} className="text-[#A1A1AA]" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <User size={16} className="text-[#A1A1AA]" />
                </div>
                <div className="flex-1 text-sm text-[#F4F4F5]">Not logged in</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={onToggle}
        />
      )}
    </>
  );
}
