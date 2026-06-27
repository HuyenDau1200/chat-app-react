import { API_URL } from './env';
import type { ChatMessage, Conversation, Session, UserSummary } from './types';

async function json<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = new Error(`Request failed: ${res.status}`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export const api = {
  async login(username: string): Promise<Session> {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });
    return json<Session>(res);
  },

  async searchUsers(token: string, q: string): Promise<UserSummary[]> {
    const res = await fetch(`${API_URL}/users?search=${encodeURIComponent(q)}`, {
      headers: authHeaders(token),
    });
    return json<UserSummary[]>(res);
  },

  async getConversations(token: string): Promise<Conversation[]> {
    const res = await fetch(`${API_URL}/conversations`, { headers: authHeaders(token) });
    return json<Conversation[]>(res);
  },

  async getMessages(token: string, withUserId: string): Promise<ChatMessage[]> {
    const res = await fetch(
      `${API_URL}/messages?withUserId=${encodeURIComponent(withUserId)}`,
      { headers: authHeaders(token) },
    );
    return json<ChatMessage[]>(res);
  },
};
