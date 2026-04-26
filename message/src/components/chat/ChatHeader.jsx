import React from 'react';
import { Phone, Video, Info, Users, Search, MoreHorizontal } from 'lucide-react';
import Avatar from '../common/Avatar';
import { useAppSelector } from '../../store/hooks';

const statusLabel = {
  online: 'Online',
  away: 'Away',
  busy: 'Do not disturb',
  offline: 'Offline',
};

export default function ChatHeader({ conversation, onInfoToggle, showInfo }) {
  const currentUser = useAppSelector((state) => state.auth.user);
  const typingUsers = useAppSelector((state) => state.chat.typingUsers[conversation._id] || {});
  
  const { type } = conversation;

  let displayName = 'Unknown User';
  let displayStatus = 'Offline';
  let rawStatus = 'offline';

  if (type === 'group') {
    displayName = conversation.chatName || 'Group Chat';
    const memberCount = conversation.participants?.length || 0;
    displayStatus = `${memberCount} members`;
  } else {
    const myId = String(currentUser?._id || currentUser?.id);
    
    const otherUser = conversation.participants?.find((p) => {
      const participantId = typeof p === 'string' ? p : String(p._id || p.id);
      return participantId !== myId;
    });

    displayName = typeof otherUser === 'string' ? 'Loading...' : (otherUser?.username || 'Unknown User');
    rawStatus = typeof otherUser === 'string' ? 'offline' : (otherUser?.status || 'offline');
    displayStatus = statusLabel[rawStatus] || 'Offline';
  }

  const isTyping = Object.keys(typingUsers).length > 0;

  return (
    <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100 bg-white flex-shrink-0">
      <div className="flex items-center gap-3">
        {type === 'group' ? (
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <Users size={18} className="text-blue-500" />
          </div>
        ) : (
          <Avatar 
            username={displayName} 
            size="md" 
            status={rawStatus}
            showStatus 
          />
        )}

        <div>
          <h2 className="font-semibold text-slate-800 text-sm leading-tight">{displayName}</h2>
          {isTyping ? (
            <div className="flex items-center gap-1 text-xs text-emerald-500">
              <span>{Object.values(typingUsers).join(', ')} typing</span>
              <span className="flex gap-0.5">
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-400">{displayStatus}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition" title="Search in conversation">
          <Search size={17} />
        </button>
        <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition" title="Voice call">
          <Phone size={17} />
        </button>
        <button className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition" title="Video call">
          <Video size={17} />
        </button>
        <button
          onClick={onInfoToggle}
          className={`p-2 rounded-lg transition ${showInfo ? 'bg-blue-50 text-blue-600' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-700'}`}
          title="Conversation info"
        >
          <Info size={17} />
        </button>
      </div>
    </div>
  );
}
