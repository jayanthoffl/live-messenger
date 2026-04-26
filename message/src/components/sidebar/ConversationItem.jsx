import React from 'react';

export default function ConversationItem({ conversation, displayName, isOnline, isActive, onSelect }) {
  const lastMessage = conversation.lastMessage || 'No messages yet';

  return (
    <button
      onClick={onSelect}
      className={`w-full px-3 py-2 text-left hover:bg-slate-800 transition border-l-2 border-transparent ${
        isActive ? 'bg-slate-800 border-l-blue-500' : ''
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-10 h-10 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center text-white text-sm font-semibold relative">
          {displayName.charAt(0).toUpperCase()}
          {isOnline && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-800"></span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-100 truncate">{displayName}</h3>
          <p className="text-xs text-slate-400 truncate">{lastMessage}</p>
        </div>
        {conversation.unreadCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold flex-shrink-0">
            {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
          </span>
        )}
      </div>
    </button>
  );
}
