import { describe, it, expect } from 'vitest';
import { chatReducer, initialChatState } from './useChat';
import type { ChatMessage } from '../lib/types';

const msg = (over: Partial<ChatMessage>): ChatMessage => ({
  id: 'm', senderId: 'a', recipientId: 'b', content: 'x',
  createdAt: '2026-01-01T00:00:00Z', readAt: null, ...over,
});

describe('chatReducer', () => {
  it('appends an incoming message to the open thread', () => {
    const state = { ...initialChatState, activePartnerId: 'a', messages: [] };
    const next = chatReducer(state, { type: 'message:new', message: msg({ id: 'm1' }) });
    expect(next.messages.map((m) => m.id)).toEqual(['m1']);
  });

  it('marks presence online', () => {
    const next = chatReducer(initialChatState, {
      type: 'presence:update', userId: 'a', online: true,
    });
    expect(next.online.has('a')).toBe(true);
  });

  it('does not duplicate a message already present (ack reconcile)', () => {
    const state = { ...initialChatState, activePartnerId: 'a', messages: [msg({ id: 'm1' })] };
    const next = chatReducer(state, { type: 'message:new', message: msg({ id: 'm1' }) });
    expect(next.messages).toHaveLength(1);
  });

  it('drops an incoming message that is not part of the open thread', () => {
    const state = { ...initialChatState, activePartnerId: 'a', messages: [] };
    const next = chatReducer(state, { type: 'message:new', message: msg({ id: 'x', senderId: 'someone-else', recipientId: 'me' }) });
    expect(next.messages).toHaveLength(0);
  });

  it('marks my messages to the partner as read on message:read', () => {
    const sent = msg({ id: 's1', senderId: 'me', recipientId: 'a', readAt: null });
    const state = { ...initialChatState, activePartnerId: 'a', messages: [sent] };
    const next = chatReducer(state, { type: 'message:read', byUserId: 'a' });
    expect(next.messages[0].readAt).not.toBeNull();
  });
});
