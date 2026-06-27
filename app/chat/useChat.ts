import { useEffect, useReducer, useRef } from 'react';
import { useNavigate } from 'react-router';
import type { Socket } from 'socket.io-client';
import { connectSocket } from '../lib/socket';
import { api } from '../lib/api';
import { auth } from '../lib/auth';
import type { ChatMessage, Conversation, Session, UserSummary } from '../lib/types';

export interface ChatState {
  online: Set<string>;
  conversations: Conversation[];
  activePartnerId: string | null;
  messages: ChatMessage[];
  typingFrom: string | null;
}

export const initialChatState: ChatState = {
  online: new Set(),
  conversations: [],
  activePartnerId: null,
  messages: [],
  typingFrom: null,
};

export type ChatAction =
  | { type: 'presence:init'; userIds: string[] }
  | { type: 'presence:update'; userId: string; online: boolean }
  | { type: 'conversations'; conversations: Conversation[] }
  | { type: 'open'; partnerId: string; messages: ChatMessage[] }
  | { type: 'message:new'; message: ChatMessage }
  | { type: 'typing'; fromUserId: string; isTyping: boolean }
  | { type: 'message:read'; byUserId: string };

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'presence:init':
      return { ...state, online: new Set(action.userIds) };
    case 'presence:update': {
      const online = new Set(state.online);
      action.online ? online.add(action.userId) : online.delete(action.userId);
      return { ...state, online };
    }
    case 'conversations':
      return { ...state, conversations: action.conversations };
    case 'open':
      return {
        ...state,
        activePartnerId: action.partnerId,
        messages: action.messages,
        conversations: state.conversations.map((c) =>
          c.user.id === action.partnerId ? { ...c, unreadCount: 0 } : c,
        ),
      };
    case 'message:new': {
      const partner =
        action.message.senderId === state.activePartnerId ||
        action.message.recipientId === state.activePartnerId;
      if (!partner) return state;
      if (state.messages.some((m) => m.id === action.message.id)) return state;
      return { ...state, messages: [...state.messages, action.message] };
    }
    case 'typing':
      return {
        ...state,
        typingFrom: action.isTyping ? action.fromUserId : null,
      };
    case 'message:read': {
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.recipientId === action.byUserId && m.readAt === null
            ? { ...m, readAt: new Date().toISOString() }
            : m,
        ),
      };
    }
    default:
      return state;
  }
}

export function useChat(session: Session) {
  const [state, dispatch] = useReducer(chatReducer, initialChatState);
  const socketRef = useRef<Socket | null>(null);
  const navigate = useNavigate();
  const handleAuthError = () => { auth.clear(); navigate('/login'); };

  useEffect(() => {
    const socket = connectSocket(session.token);
    socketRef.current = socket;
    socket.on('presence:init', (ids: string[]) =>
      dispatch({ type: 'presence:init', userIds: ids }));
    socket.on('presence:update', (p: { userId: string; online: boolean }) =>
      dispatch({ type: 'presence:update', ...p }));
    socket.on('message:new', (m: { id: string; fromUserId: string; content: string; createdAt: string }) =>
      dispatch({
        type: 'message:new',
        message: {
          id: m.id, senderId: m.fromUserId, recipientId: session.userId,
          content: m.content, createdAt: m.createdAt, readAt: null,
        },
      }));
    socket.on('typing', (t: { fromUserId: string; isTyping: boolean }) =>
      dispatch({ type: 'typing', ...t }));
    socket.on('message:read', (r: { byUserId: string }) =>
      dispatch({ type: 'message:read', byUserId: r.byUserId }));

    const refresh = () =>
      api.getConversations(session.token).then((c) =>
        dispatch({ type: 'conversations', conversations: c }))
        .catch((err: { status?: number }) => {
          if (err?.status === 401) handleAuthError();
        });
    socket.on('connect', refresh);
    socket.on('message:new', refresh);

    return () => { socket.disconnect(); };
  }, [session.token, session.userId]);

  async function openConversation(partnerId: string) {
    try {
      const messages = (await api.getMessages(session.token, partnerId)).reverse();
      dispatch({ type: 'open', partnerId, messages });
      socketRef.current?.emit('message:read', { fromUserId: partnerId });
    } catch (err) {
      if ((err as { status?: number })?.status === 401) handleAuthError();
    }
  }

  function send(content: string) {
    const partnerId = state.activePartnerId;
    if (!partnerId || !content.trim()) return;
    socketRef.current?.emit(
      'message:send',
      { toUserId: partnerId, content },
      (ack: { id: string; createdAt: string }) => {
        dispatch({
          type: 'message:new',
          message: {
            id: ack.id, senderId: session.userId, recipientId: partnerId,
            content, createdAt: ack.createdAt, readAt: null,
          },
        });
      },
    );
  }

  function setTyping(isTyping: boolean) {
    if (state.activePartnerId) {
      socketRef.current?.emit('typing', { toUserId: state.activePartnerId, isTyping });
    }
  }

  return { state, openConversation, send, setTyping };
}

// Suppress unused import warning — UserSummary is re-exported for convenience
export type { UserSummary };
