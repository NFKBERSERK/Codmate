import { useRef, useEffect } from 'react';
import { User, Bot, Copy, Check } from 'lucide-react';
import type { Message } from '@/types';
import { useState } from 'react';

interface ChatWindowProps {
  messages: Message[];
  isGenerating: boolean;
}

function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-block my-3 relative group">
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/5">
        <span className="text-xs text-[#A1A1AA] uppercase">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="text-sm overflow-x-auto">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function MessageContent({ content }: { content: string }) {
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w+)?\n([\s\S]*?)```/);
          if (match) {
            const [, language, code] = match;
            return <CodeBlock key={index} code={code.trim()} language={language} />;
          }
        }
        return (
          <p key={index} className="whitespace-pre-wrap leading-relaxed">
            {part}
          </p>
        );
      })}
    </>
  );
}

export function ChatWindow({ messages, isGenerating }: ChatWindowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#B6FF2E]/10 flex items-center justify-center mx-auto mb-4">
            <Bot size={32} className="text-[#B6FF2E]" />
          </div>
          <h2 className="text-2xl font-heading font-light mb-2">How can I help you today?</h2>
          <p className="text-[#A1A1AA] text-sm max-w-md mx-auto">
            I'm Codmate, your AI coding assistant. Ask me anything about code, debugging, or software architecture.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {messages.map((message, index) => (
          <div
            key={message.id}
            className={`flex gap-4 animate-fade-in ${
              message.role === 'user' ? 'flex-row' : 'flex-row'
            }`}
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            {/* Avatar */}
            <div className="flex-shrink-0">
              {message.role === 'user' ? (
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <User size={16} className="text-[#A1A1AA]" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#B6FF2E]/10 flex items-center justify-center">
                  <Bot size={16} className="text-[#B6FF2E]" />
                </div>
              )}
            </div>

            {/* Message Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">
                  {message.role === 'user' ? 'You' : 'Codmate'}
                </span>
                <span className="text-xs text-[#A1A1AA]">
                  {new Date(message.timestamp).toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              <div
                className={`text-[#F4F4F5] text-sm ${
                  message.role === 'user' ? 'message-user rounded-2xl px-4 py-3 inline-block' : 'message-assistant'
                }`}
              >
                <MessageContent content={message.content} />
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isGenerating && (
          <div className="flex gap-4 animate-fade-in">
            <div className="w-8 h-8 rounded-full bg-[#B6FF2E]/10 flex items-center justify-center flex-shrink-0">
              <Bot size={16} className="text-[#B6FF2E]" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium">Codmate</span>
              </div>
              <div className="loading-dots py-3">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
