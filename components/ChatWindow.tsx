import React, { useEffect, useRef } from 'react';
import { Message, Language } from '../types';
import MessageBubble from './MessageBubble';
import Spinner from './icons/Spinner';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  lang: Language;
  onFeedback: (messageId: number, feedback: 'up' | 'down') => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, lang, onFeedback }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  return (
    <div className="flex-1 p-4 overflow-y-auto bg-slate-900">
      <div className="max-w-4xl mx-auto space-y-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} lang={lang} onFeedback={onFeedback} />
        ))}
        {isLoading && (
          <div className="flex justify-start animate-fade-in-up">
            <div className="bg-slate-800 rounded-lg p-3 max-w-lg flex items-center space-x-3 shadow">
              <Spinner />
              <span className="text-slate-300 text-sm font-medium">Krishi Mitra is thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default ChatWindow;