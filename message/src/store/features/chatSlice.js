import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  conversations: [],
  activeConversation: null,
  activeMessages: [],
  typingUsers: {}, // Track who is typing in each conversation
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setConversations: (state, action) => {
      state.conversations = action.payload.map(chat => ({ ...chat, id: chat._id }));
    },
    setActiveConversation: (state, action) => {
      state.activeConversation = action.payload;
    },
    setActiveMessages: (state, action) => {
      state.activeMessages = action.payload;
    },
    addMessage: (state, action) => {
      const messageExists = state.activeMessages.some(
        (msg) => msg._id === action.payload._id
      );

      if (!messageExists) {
        state.activeMessages.push(action.payload);
      }
      
      const conversation = state.conversations.find(c => c._id === action.payload.chatId);
      if (conversation) {
        conversation.lastMessage = action.payload.content;
      }
    },
    updateMessageAsDeleted: (state, action) => {
      const messageId = action.payload;
      const message = state.activeMessages.find(msg => msg._id === messageId);
      if (message) {
        message.isDeleted = true;
        message.content = "This message was deleted";
      }
    },
    addConversation: (state, action) => {
      const exists = state.conversations.find(c => c._id === action.payload._id);
      if (!exists) {
        state.conversations.unshift({ ...action.payload, _id: action.payload._id });
      }
    },
    setTypingUsers: (state, action) => {
      const { conversationId, typingUsers } = action.payload;
      state.typingUsers[conversationId] = typingUsers;
    },
  },
});

export const { 
  setConversations, 
  setActiveConversation, 
  setActiveMessages, 
  addMessage, 
  addConversation,
  updateMessageAsDeleted,
  setTypingUsers,
} = chatSlice.actions;

export default chatSlice.reducer;
