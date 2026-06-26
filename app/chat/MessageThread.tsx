import { useState } from 'react';
import type { ChatMessage } from '../lib/types';

interface Props {
  myId: string;
  partnerName: string | null;
  partnerOnline: boolean;
  messages: ChatMessage[];
  typing: boolean;
  onSend: (text: string) => void;
  onTyping: (isTyping: boolean) => void;
}

export function MessageThread({
  myId, partnerName, partnerOnline, messages, typing, onSend, onTyping,
}: Props) {
  const [text, setText] = useState('');

  if (!partnerName) {
    return (
      <main className="flex flex-1 items-center justify-center text-gray-400">
        Pick someone to start chatting
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b px-4 py-3">
        <span className="font-semibold">{partnerName}</span>
        <span className="ml-2 text-xs text-gray-400">
          {partnerOnline ? 'online' : 'offline'}
        </span>
      </header>
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.map((m) => {
          const mine = m.senderId === myId;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs rounded-lg px-3 py-2 text-sm ${
                  mine ? 'bg-blue-600 text-white' : 'bg-gray-100'
                }`}
              >
                {m.content}
                {mine && (
                  <span className="ml-2 text-[10px] opacity-70">
                    {m.readAt ? '✓✓' : '✓'}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {typing && <p className="text-xs text-gray-400">{partnerName} is typing…</p>}
      </div>
      <form
        className="flex gap-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSend(text);
          setText('');
          onTyping(false);
        }}
      >
        <input
          className="flex-1 rounded border px-3 py-2"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onTyping(e.target.value.length > 0);
          }}
        />
        <button type="submit" className="rounded bg-blue-600 px-4 text-white">
          Send
        </button>
      </form>
    </main>
  );
}
