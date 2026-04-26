// Type definitions (for reference in JS comments)
/*
MessageStatus = 'sent' | 'delivered' | 'read'
UserStatus = 'online' | 'offline' | 'away' | 'busy'

User {
  _id: string,
  username: string,
  avatar?: string,
  status: UserStatus,
  lastSeen?: string
}

Message {
  _id: string,
  senderId: string,
  senderName: string,
  senderAvatar?: string,
  text: string,
  timestamp: string,
  status: MessageStatus,
  isMe: boolean,
  reactions?: { emoji: string, count: number }[]
}

Conversation {
  _id: string,
  type: '1:1' | 'group',
  participants: User[],
  chatName?: string,
  groupAdmins?: User[],
  latestMessage?: any,
  unreadCount?: number,
  createdAt?: string,
  updatedAt?: string
}

ActiveChat {
  conversation: Conversation,
  messages: Message[]
}
*/

export const typeDefinitions = {};
