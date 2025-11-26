import React from 'react';
import { Message } from '../types';
import { User, Bot, Volume2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface ChatBubbleProps {
  message: Message;
  onPlayAudio?: (text: string) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onPlayAudio }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] sm:max-w-[75%] gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isUser ? 'bg-slate-200 dark:bg-slate-700 text-slate-600' : 'bg-bangla-green text-white'}`}>
          {isUser ? <User size={16} /> : <Bot size={16} />}
        </div>

        {/* Bubble */}
        <div className={`p-4 rounded-2xl shadow-sm ${
          isUser 
            ? 'bg-bangla-green text-white rounded-tr-none' 
            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-none'
        }`}>
          {message.image && (
            <img 
              src={`data:image/jpeg;base64,${message.image}`} 
              alt="Uploaded" 
              className="max-w-full h-auto rounded-lg mb-2 border border-white/20"
            />
          )}
          
          <div className="prose dark:prose-invert prose-sm max-w-none break-words">
            <ReactMarkdown>{message.text}</ReactMarkdown>
          </div>

          {!isUser && onPlayAudio && (
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-end">
              <button 
                onClick={() => onPlayAudio(message.text)}
                className="text-slate-400 hover:text-bangla-green dark:hover:text-emerald-400 transition-colors"
                title="Play Audio"
              >
                <Volume2 size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
