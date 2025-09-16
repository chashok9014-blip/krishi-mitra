import React from 'react';
import { Message, Language } from '../types';
import useTextToSpeech from '../hooks/useTextToSpeech';
import SpeakerIcon from './icons/SpeakerIcon';
import ThumbUpIcon from './icons/ThumbUpIcon';
import ThumbDownIcon from './icons/ThumbDownIcon';

interface MessageBubbleProps {
  message: Message;
  lang: Language;
  onFeedback: (messageId: number, feedback: 'up' | 'down') => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, lang, onFeedback }) => {
  const { speak, isSpeaking } = useTextToSpeech();
  const isUser = message.sender === 'user';
  const feedbackGiven = message.feedback !== null && message.feedback !== undefined;

  const handleSpeak = () => {
    speak(message.text, lang);
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      <div
        className={`rounded-xl p-3.5 max-w-lg shadow-sm ${
          isUser
            ? 'bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-br-none'
            : 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
        }`}
      >
        {message.image && (
            <img src={message.image} alt="User upload" className="rounded-lg mb-2 max-h-60 w-auto" />
        )}
        <p className="whitespace-pre-wrap leading-relaxed">{message.text}</p>
        {!isUser && (
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-600/50">
            <button 
              onClick={handleSpeak} 
              disabled={isSpeaking}
              className="text-slate-400 hover:text-emerald-400 disabled:opacity-50 transition-colors"
              aria-label="Read message aloud"
            >
              <SpeakerIcon className={`w-5 h-5 ${isSpeaking ? 'text-emerald-400 animate-pulse' : ''}`} />
            </button>
            <div className="flex items-center space-x-2">
                <button
                    onClick={() => onFeedback(message.id, 'up')}
                    disabled={feedbackGiven}
                    className={`p-1 rounded-full transition-colors ${message.feedback === 'up' ? 'text-emerald-500' : 'text-slate-500 hover:bg-slate-700' } disabled:opacity-70 disabled:hover:bg-transparent`}
                    aria-label="Good response"
                >
                    <ThumbUpIcon className="w-4 h-4" />
                </button>
                <button
                    onClick={() => onFeedback(message.id, 'down')}
                    disabled={feedbackGiven}
                    className={`p-1 rounded-full transition-colors ${message.feedback === 'down' ? 'text-red-500' : 'text-slate-500 hover:bg-slate-700' } disabled:opacity-70 disabled:hover:bg-transparent`}
                    aria-label="Bad response"
                >
                    <ThumbDownIcon className="w-4 h-4" />
                </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;