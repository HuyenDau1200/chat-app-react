export interface Session { userId: string; username: string; token: string; }
export interface UserSummary { id: string; username: string; online: boolean; }
export interface ChatMessage {
  id: string;
  senderId: string;
  recipientId: string;
  content: string;
  createdAt: string;
  readAt: string | null;
}
export interface Conversation {
  user: UserSummary;
  lastMessage: ChatMessage;
  unreadCount: number;
}
