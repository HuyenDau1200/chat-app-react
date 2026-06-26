import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import Login from './login';
import { api } from '../lib/api';

describe('Login route', () => {
  beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

  it('logs in and stores the session on submit', async () => {
    vi.spyOn(api, 'login').mockResolvedValue({ userId: 'u1', username: 'alice', token: 't' });
    const Stub = createRoutesStub([
      { path: '/login', Component: Login },
      { path: '/chat', Component: () => <div>chat-page</div> },
    ]);
    render(<Stub initialEntries={['/login']} />);

    fireEvent.change(screen.getByPlaceholderText(/username/i), {
      target: { value: 'alice' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enter|join|chat/i }));

    await waitFor(() => expect(api.login).toHaveBeenCalledWith('alice'));
    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem('chat.session')!).username).toBe('alice'),
    );
  });
});
