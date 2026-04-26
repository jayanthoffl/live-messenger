import React, { useState } from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import InfoPanel from './InfoPanel';

export default function ChatWindow({ conversation, messages, members, conversationId, onSendMessage }) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="flex-1 flex h-full overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <ChatHeader
          conversation={conversation}
          onInfoToggle={() => setShowInfo(!showInfo)}
          showInfo={showInfo}
        />
        <MessageList
          messages={messages}
          isGroupChat={conversation.type === 'group'}
          conversationId={conversationId}
        />
        
        <MessageInput onSend={(text, file) => onSendMessage(text, file)} />
      </div>

      {showInfo && (
        <InfoPanel
          conversation={conversation}
          members={members}
          onClose={() => setShowInfo(false)}
        />
      )}
    </div>
  );
}
