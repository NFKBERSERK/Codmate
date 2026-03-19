import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { ChatWindow } from '@/components/ChatWindow';
import { MessageInput } from '@/components/MessageInput';
import { LoginModal } from '@/components/LoginModal';
import { useAuth } from '@/hooks/useAuth';
import { useChats } from '@/hooks/useChats';
import { LogIn } from 'lucide-react';

function App() {
  const { isAuthenticated, user, login, logout, signup } = useAuth();
  const {
    chats,
    currentChat,
    currentChatId,
    isGenerating,
    setCurrentChatId,
    createChat,
    deleteChat,
    renameChat,
    sendMessage,
  } = useChats();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Create initial chat if none exists
  useEffect(() => {
    if (chats.length === 0 && !currentChatId) {
      createChat();
    }
  }, [chats.length, currentChatId, createChat]);

  const handleSendMessage = async (content: string) => {
    if (!isAuthenticated) {
      setLoginModalOpen(true);
      return;
    }
    await sendMessage(content);
  };

  const handleCreateChat = () => {
    if (!isAuthenticated) {
      setLoginModalOpen(true);
      return;
    }
    createChat();
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-[#0B0B0D] text-[#F4F4F5]">
      {/* Grain Overlay */}
      <div className="grain-overlay" />

      {/* Sidebar */}
      <Sidebar
        chats={chats}
        currentChatId={currentChatId}
        user={user}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onCreateChat={handleCreateChat}
        onSelectChat={(id) => {
          setCurrentChatId(id);
          setSidebarOpen(false);
        }}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
        onLogout={logout}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-white/5 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#B6FF2E] flex items-center justify-center">
              <span className="text-[#0B0B0D] font-semibold text-xs">C</span>
            </div>
            <span className="font-heading font-medium">Codmate</span>
          </div>
          {!isAuthenticated && (
            <button
              onClick={() => setLoginModalOpen(true)}
              className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1.5"
            >
              <LogIn size={14} />
              Sign in
            </button>
          )}
        </header>

        {/* Desktop Header */}
        <header className="hidden lg:flex items-center justify-between px-6 py-3 border-b border-white/5">
          <div className="flex items-center gap-4">
          </div>
          <div className="flex items-center gap-3">
            {!isAuthenticated ? (
              <button
                onClick={() => setLoginModalOpen(true)}
                className="btn-primary text-sm py-2 px-4 flex items-center gap-2"
              >
                <LogIn size={16} />
                Sign in
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm text-[#A1A1AA]">{user?.name}</span>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6FF2E] to-[#8BC34A] flex items-center justify-center">
                  <span className="text-[#0B0B0D] font-medium text-sm">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Chat Window */}
        <ChatWindow 
          messages={currentChat?.messages || []} 
          isGenerating={isGenerating} 
        />

        {/* Message Input */}
        <MessageInput
          onSend={handleSendMessage}
          disabled={isGenerating}
          placeholder={isAuthenticated ? 'Message Codmate...' : 'Sign in to start chatting'}
        />
      </main>

      {/* Login Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLogin={login}
        onSignup={signup}
      />
    </div>
  );
}

export default App;
