import type { Conversation, UserSummary } from '../lib/types';

interface Props {
  conversations: Conversation[];
  searchResults: UserSummary[];
  online: Set<string>;
  activePartnerId: string | null;
  onSearch: (q: string) => void;
  onOpen: (partnerId: string) => void;
}

export function ConversationList({
  conversations, searchResults, online, activePartnerId, onSearch, onOpen,
}: Props) {
  return (
    <aside className="flex w-72 flex-col border-r bg-white">
      <div className="p-3">
        <input
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="Find user by username…"
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {searchResults.length > 0 && (
          <div className="border-b">
            <p className="px-3 py-1 text-xs uppercase text-gray-400">People</p>
            {searchResults.map((u) => (
              <button
                key={u.id}
                onClick={() => onOpen(u.id)}
                className="flex w-full items-center gap-2 px-3 py-2 hover:bg-gray-50"
              >
                <Dot online={online.has(u.id)} />
                <span>{u.username}</span>
              </button>
            ))}
          </div>
        )}
        {conversations.map((c) => (
          <button
            key={c.user.id}
            onClick={() => onOpen(c.user.id)}
            className={`flex w-full items-center justify-between px-3 py-2 hover:bg-gray-50 ${
              activePartnerId === c.user.id ? 'bg-blue-50' : ''
            }`}
          >
            <span className="flex items-center gap-2">
              <Dot online={online.has(c.user.id)} />
              <span className="truncate">{c.user.username}</span>
            </span>
            {c.unreadCount > 0 && (
              <span className="rounded-full bg-blue-600 px-2 text-xs text-white">
                {c.unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>
    </aside>
  );
}

function Dot({ online }: { online: boolean }) {
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full ${online ? 'bg-green-500' : 'bg-gray-300'}`}
    />
  );
}
