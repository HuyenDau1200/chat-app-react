import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { auth } from '../lib/auth';
import { api } from '../lib/api';
import type { Session, UserSummary } from '../lib/types';
import { useChat } from '../chat/useChat';
import { ConversationList } from '../chat/ConversationList';
import { MessageThread } from '../chat/MessageThread';

export default function Chat() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const s = auth.load();
    if (!s) { navigate('/login'); return; }
    setSession(s);
  }, [navigate]);

  if (!session) return null;
  return <ChatInner session={session} />;
}

function ChatInner({ session }: { session: Session }) {
  const { state, openConversation, send, setTyping } = useChat(session);
  const [searchResults, setSearchResults] = useState<UserSummary[]>([]);
  const [openedUser, setOpenedUser] = useState<UserSummary | null>(null);

  async function onSearch(q: string) {
    if (!q.trim()) { setSearchResults([]); return; }
    setSearchResults(await api.searchUsers(session.token, q));
  }

  function handleOpen(id: string) {
    const u = state.conversations.find((c) => c.user.id === id)?.user
      ?? searchResults.find((x) => x.id === id)
      ?? null;
    setOpenedUser(u);
    openConversation(id);
    setSearchResults([]);
  }

  const partner =
    state.conversations.find((c) => c.user.id === state.activePartnerId)?.user ??
    searchResults.find((u) => u.id === state.activePartnerId) ??
    (openedUser?.id === state.activePartnerId ? openedUser : null);

  return (
    <div className="flex h-screen">
      <ConversationList
        conversations={state.conversations}
        searchResults={searchResults}
        online={state.online}
        activePartnerId={state.activePartnerId}
        onSearch={onSearch}
        onOpen={handleOpen}
      />
      <MessageThread
        myId={session.userId}
        partnerName={partner?.username ?? null}
        partnerOnline={partner ? state.online.has(partner.id) : false}
        messages={state.messages}
        typing={state.typingFrom === state.activePartnerId && state.typingFrom !== null}
        onSend={send}
        onTyping={setTyping}
      />
    </div>
  );
}
