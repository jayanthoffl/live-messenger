import React, { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { useAppSelector } from '../../store/hooks';

function shouldShowAvatar(messages, index) {
  if (messages[index].isMe) return false;
  const next = messages[index + 1];
  return !next || next.isMe || next.senderId !== messages[index].senderId;
}

function shouldShowName(messages, index) {
  const prev = messages[index - 1];
  return !prev || prev.senderId !== messages[index].senderId;
}

function isNewDay(messages, index) {
  return index === 0;
}

export default function MessageList({ messages, isGroupChat, conversationId }) {
  const bottomRef = useRef(null);
  const typingUsers = useAppSelector((state) => state.chat.typingUsers[conversationId] || {});
  const wallpaper = useAppSelector((state) => {
    const chat = state.chat.conversations.find(c => c._id === conversationId);
    return chat?.wallpaper?.url;
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const backgroundStyle = wallpaper ? {
    backgroundImage: `url(${wallpaper})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundAttachment: 'fixed'
  } : {};

  return (
    <div 
      className="flex-1 overflow-y-auto px-4 py-4 bg-slate-50 scroll-smooth relative"
      style={backgroundStyle}
    >
      {wallpaper && <div className="absolute inset-0 bg-black/20 pointer-events-none" />}
      
      <div className="relative z-10">
        {messages.map((message, index) => (
          <div key={message._id}>
            {isNewDay(messages, index) && (
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400 font-medium px-2">Today</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>
            )}
            <MessageBubble
              message={message}
              showAvatar={shouldShowAvatar(messages, index)}
              showName={shouldShowName(messages, index)}
              isGroupChat={isGroupChat}
            />
          </div>
        ))}

        {Object.keys(typingUsers).length > 0 && (
          <TypingIndicator typingUsers={Object.values(typingUsers)} />
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
