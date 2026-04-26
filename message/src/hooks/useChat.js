import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setConversations,
  setActiveConversation,
  setActiveMessages,
  addMessage,
  updateMessageAsDeleted,
  addConversation,
  setTypingUsers,
} from '../store/features/chatSlice';

const ENDPOINT = 'http://localhost:5000';

// Module-level socket — one instance for the entire app lifetime.
// NOT in React state so it never causes re-renders or effect re-runs.
let socketInstance = null;

export function useChat() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { conversations, activeConversation, activeMessages, typingUsers } =
    useAppSelector((state) => state.chat);

  const typingTimeoutRef = useRef(null);

  // ─── 1. Socket lifecycle — create once on login, destroy on logout ───────
  useEffect(() => {
    if (!isAuthenticated || !user) {
      if (socketInstance) {
        socketInstance.disconnect();
        socketInstance = null;
      }
      return;
    }

    // Already connected — don't create a second socket
    if (socketInstance?.connected) return;

    const socket = io(ENDPOINT, { transports: ['websocket', 'polling'] });
    socketInstance = socket;

    socket.on('connect', () => {
      console.log('[Socket] connected:', socket.id);
      socket.emit('setup', String(user._id));
    });

    // Re-join setup room after reconnect (server restart etc.)
    socket.on('reconnect', () => {
      console.log('[Socket] reconnected — re-emitting setup');
      socket.emit('setup', String(user._id));
    });

    // ── Global message listener — NEVER torn down while logged in ──
    socket.on('message received', (newMessage) => {
      console.log('[Socket] message received', newMessage._id);
      dispatch(addMessage(newMessage));
    });

    socket.on('message deleted', (deleted) => {
      dispatch(updateMessageAsDeleted(deleted._id));
    });

    socket.on('typing status', ({ conversationId, typingUsers: names }) => {
      const obj = names.reduce((acc, n) => ({ ...acc, [n]: n }), {});
      dispatch(setTypingUsers({ conversationId, typingUsers: obj }));
    });

    // No cleanup here — socket stays alive for the session.
    // We only disconnect on logout (the !isAuthenticated branch above).
  }, [isAuthenticated, user?._id, dispatch]);

  // ─── 2. Fetch initial conversation list ──────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) return;
    axios
      .get(`${ENDPOINT}/api/chats`)
      .then(({ data }) => dispatch(setConversations(data)))
      .catch(console.error);
  }, [isAuthenticated, dispatch]);

  // ─── 3. Join/leave rooms + fetch messages when chat changes ──────────────
  // Keyed on the conversation _id STRING, not the object, to avoid
  // re-running when unrelated object fields change.
  const activeConversationId = activeConversation?._id ?? null;

  useEffect(() => {
    if (!activeConversationId) return;

    const socket = socketInstance;

    const joinAndFetch = () => {
      socket?.emit('join chat', String(activeConversationId));
      console.log('[Socket] joined room', activeConversationId);

      axios
        .get(`${ENDPOINT}/api/messages/${activeConversationId}`)
        .then(({ data }) => dispatch(setActiveMessages(data)))
        .catch(console.error);
    };

    if (socket?.connected) {
      joinAndFetch();
    } else {
      // Socket not yet connected — wait for it
      socket?.once('connect', joinAndFetch);
    }

    return () => {
      socket?.emit('leave chat', String(activeConversationId));
      socket?.off('connect', joinAndFetch); // clean up the once() if it fired
    };
  }, [activeConversationId, dispatch]);

  // ─── 4. UI Actions ───────────────────────────────────────────────────────
  const selectConversation = useCallback(
    (conversationIdOrObject) => {
      const chat =
        typeof conversationIdOrObject === 'string'
          ? conversations.find((c) => c._id === conversationIdOrObject)
          : conversationIdOrObject;
      if (chat) dispatch(setActiveConversation(chat));
    },
    [conversations, dispatch]
  );

  const startDirectMessage = async (email) => {
    if (!email.trim() || !user) return { error: 'Please enter an email' };
    try {
      const { data: users } = await axios.get(
        `${ENDPOINT}/api/users/search?search=${email}`
      );
      if (!users.length) return { error: 'User not found' };

      const { data: newChat } = await axios.post(`${ENDPOINT}/api/chats`, {
        participantId: users[0]._id,
        isGroup: false,
      });

      dispatch(addConversation(newChat));
      dispatch(setActiveConversation(newChat));
      return { success: true };
    } catch {
      return { error: 'An error occurred while creating the chat' };
    }
  };

  const sendMessage = useCallback(
    async (text, file = null) => {
      if ((!text?.trim() && !file) || !activeConversation) return;

      try {
        let responseData;

        if (file) {
          const formData = new FormData();
          formData.append('media', file);
          formData.append('chatId', activeConversation._id);
          if (text?.trim()) formData.append('content', text);
          const { data } = await axios.post(
            `${ENDPOINT}/api/messages/media`,
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
          responseData = data;
        } else {
          const { data } = await axios.post(`${ENDPOINT}/api/messages`, {
            content: text,
            chatId: activeConversation._id,
          });
          responseData = data;
        }

        // Add to sender's own UI immediately
        dispatch(addMessage(responseData));

        // Broadcast to everyone else in the room
        socketInstance?.emit('new message', responseData);

        // Clear typing indicator
        socketInstance?.emit('stop typing', {
          conversationId: activeConversation._id,
          userId: user._id,
          userName: user.username,
        });
      } catch (error) {
        console.error('sendMessage failed', error);
        if (error.response?.status === 413) alert('File is too large!');
      }
    },
    [activeConversation, dispatch, user]
  );

  const handleUserTyping = useCallback(() => {
    if (!activeConversation || !socketInstance) return;

    socketInstance.emit('user typing', {
      conversationId: activeConversation._id,
      userId: user._id,
      userName: user.username,
      isTyping: true,
    });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketInstance?.emit('stop typing', {
        conversationId: activeConversation._id,
        userId: user._id,
        userName: user.username,
      });
    }, 3000);
  }, [activeConversation, user]);

  return {
    conversations,
    activeConversation,
    activeMessages,
    typingUsers,
    selectConversation,
    sendMessage,
    startDirectMessage,
    handleUserTyping,
  };
}
