import { redirect } from 'react-router';

export function clientLoader() {
  const hasSession = typeof window !== 'undefined' && localStorage.getItem('chat.session');
  return redirect(hasSession ? '/chat' : '/login');
}

export default function Home() {
  return null;
}
