import React from 'react';

export default function TypingIndicator({ typingUsers = [] }) {
  return (
    <div className="flex items-end gap-2 my-2 px-2">
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
      </div>
      <span className="text-sm text-slate-500">
        {typingUsers.length === 1 
          ? `${typingUsers[0]} is typing...` 
          : `${typingUsers.join(', ')} are typing...`}
      </span>
    </div>
  );
}
