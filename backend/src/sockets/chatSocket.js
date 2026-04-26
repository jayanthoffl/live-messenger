// Track active users in each conversation
const activeTypingUsers = {};

export const configureSockets = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);

    // User Setup: When a user logs in
    socket.on('setup', (userId) => {
      socket.join(String(userId));
      console.log(`✅ User ${userId} is online and setup.`);
      socket.emit('connected');
    });

    // Join Chat Room: When a user opens a specific chat
    socket.on('join chat', (chatId) => {
      socket.join(String(chatId));
      console.log(`👤 User joined room: ${chatId}`);
    });

    // Real-time Messaging: When a user sends a message
    socket.on('new message', (newMessage) => {
      // Coerce to string — Mongoose ObjectIds can be objects, not plain strings.
      // socket.to() must match the exact string used in socket.join()
      const chatId = String(newMessage.chatId);
      console.log(`📨 Message in room ${chatId} — broadcasting to others`);
      socket.to(chatId).emit('message received', newMessage);
    });

    // Typing Indicator: When a user starts typing
    socket.on('user typing', (data) => {
      const { conversationId, userId, userName, isTyping } = data;

      if (!activeTypingUsers[conversationId]) {
        activeTypingUsers[conversationId] = {};
      }

      if (isTyping) {
        activeTypingUsers[conversationId][userId] = userName;
      } else {
        delete activeTypingUsers[conversationId][userId];
      }

      // Broadcast to all users in the conversation
      io.to(conversationId).emit('typing status', {
        conversationId,
        typingUsers: Object.values(activeTypingUsers[conversationId] || {})
      });
    });

    // Stop typing
    socket.on('stop typing', (data) => {
      const { conversationId, userId } = data;

      if (activeTypingUsers[conversationId]) {
        delete activeTypingUsers[conversationId][userId];

        io.to(conversationId).emit('typing status', {
          conversationId,
          typingUsers: Object.values(activeTypingUsers[conversationId] || {})
        });
      }
    });

    // Leave Chat Room
    socket.on('leave chat', (chatId) => {
      socket.leave(chatId);
      console.log(`👤 User left room: ${chatId}`);

      // Clean up typing users when leaving
      if (activeTypingUsers[chatId]) {
        delete activeTypingUsers[chatId];
      }
    });

    // Message Deleted
    socket.on('message deleted', (deletedMessage) => {
      socket.to(deletedMessage.chatId).emit('message deleted', deletedMessage);
    });

    // User Kicked
    socket.on('user kicked', ({ chatId, removedUserId }) => {
      socket.to(chatId).emit('user kicked', { chatId, removedUserId });
    });

    // Wallpaper Updated
    socket.on('wallpaper updated', ({ chatId, wallpaper }) => {
      io.to(chatId).emit('wallpaper updated', { chatId, wallpaper });
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);

      // Clean up typing users on disconnect
      Object.keys(activeTypingUsers).forEach((chatId) => {
        delete activeTypingUsers[chatId];
      });
    });
  });
};
