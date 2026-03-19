import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function MessageInput({ onSend, disabled, placeholder }: MessageInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [message]);

  return (
    <div className="border-t border-white/5 p-4">
      <div className="max-w-3xl mx-auto">
        <div className="relative flex items-end gap-2 bg-[#121216] border border-white/10 rounded-2xl p-3 focus-within:border-[#B6FF2E]/50 focus-within:ring-1 focus-within:ring-[#B6FF2E]/20 transition-all">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || 'Message Codmate...'}
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent border-none outline-none resize-none text-[#F4F4F5] placeholder:text-[#A1A1AA] text-sm min-h-[20px] max-h-[200px] py-1"
          />
          <button
            onClick={handleSubmit}
            disabled={!message.trim() || disabled}
            className={`flex-shrink-0 p-2 rounded-xl transition-all ${
              message.trim() && !disabled
                ? 'bg-[#B6FF2E] text-[#0B0B0D] hover:shadow-lg hover:shadow-[#B6FF2E]/20'
                : 'bg-white/5 text-[#A1A1AA] cursor-not-allowed'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
        <div className="text-center mt-2">
          <p className="text-xs text-[#A1A1AA]/60">
            Codmate can make mistakes. Consider checking important information.
          </p>
        </div>
      </div>
    </div>
  );
}
