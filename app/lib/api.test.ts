import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';

describe('api.login', () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it('POSTs the username and returns the session', async () => {
    const session = { userId: 'u1', username: 'alice', token: 't' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(session),
    }));
    const result = await api.login('alice');
    expect(result).toEqual(session);
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3000/auth/login',
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('throws on a non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400 }));
    await expect(api.login('a')).rejects.toThrow();
  });
});
