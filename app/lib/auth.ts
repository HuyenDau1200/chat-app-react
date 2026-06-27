import type { Session } from './types';

const KEY = 'chat.session';

export const auth = {
  save(session: Session) {
    localStorage.setItem(KEY, JSON.stringify(session));
  },
  load(): Session | null {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  },
  clear() {
    localStorage.removeItem(KEY);
  },
};
