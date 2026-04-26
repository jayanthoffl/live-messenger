import React from 'react';
import ConversationItem from './ConversationItem';
import { useAppSelector } from '../../store/hooks';

export default function ConversationList({ conversations, activeId, onSelect, searchQuery }) {
  const currentUser = useAppSelector((state) => state.auth.user);

  const getChatDetails = (chat) => {
    if (chat.type === 'group') {
      return {
        name: chat.chatName || 'Group Chat',
        avatar: undefined,
        isOnline: false,
      };
    }
    
    const myId = String(currentUser?._id || currentUser?.id);
    
    const otherUser = chat.participants?.find((p) => {
      const participantId = typeof p === 'string' ? p : String(p._id || p.id);
      return participantId !== myId;
    });

    const finalName = typeof otherUser === 'string' 
      ? 'Loading...'
      : otherUser?.username || 'Unknown User';

    return {
      name: finalName,
      avatar: typeof otherUser === 'string' ? undefined : otherUser?.avatar,
      isOnline: typeof otherUser === 'string' ? false : otherUser?.status === 'online',
    };
  };

  const dms = conversations.filter((c) => c.type === '1:1');
  const groups = conversations.filter((c) => c.type === 'group');

  const filterConversations = (list) =>
    list.filter((c) => {
      const { name } = getChatDetails(c);
      return name.toLowerCase().includes(searchQuery.toLowerCase());
    });

  const filteredDMs = filterConversations(dms);
  const filteredGroups = filterConversations(groups);

  return (
    <div className="flex-1 overflow-y-auto">
      {filteredDMs.length > 0 && (
        <>
          <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase sticky top-0 bg-slate-900">
            Direct Messages
          </div>
          {filteredDMs.map((conversation) => {
            const { name, isOnline } = getChatDetails(conversation);
            return (
              <ConversationItem
                key={conversation._id}
                conversation={conversation}
                displayName={name}
                isOnline={isOnline}
                isActive={activeId === conversation._id}
                onSelect={() => onSelect(conversation)}
              />
            );
          })}
        </>
      )}

      {filteredGroups.length > 0 && (
        <>
          <div className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase sticky top-0 bg-slate-900">
            Groups
          </div>
          {filteredGroups.map((conversation) => {
            const { name } = getChatDetails(conversation);
            return (
              <ConversationItem
                key={conversation._id}
                conversation={conversation}
                displayName={name}
                isActive={activeId === conversation._id}
                onSelect={() => onSelect(conversation)}
              />
            );
          })}
        </>
      )}

      {filteredDMs.length === 0 && filteredGroups.length === 0 && (
        <div className="px-4 py-8 text-center text-slate-500 text-sm">
          No conversations found
        </div>
      )}
    </div>
  );
}
