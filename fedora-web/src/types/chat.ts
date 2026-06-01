export type ChatSender = 'client' | 'staff' | 'system';

export type ChatRole = 'guest' | 'client' | 'staff';

export type ChatAccess = {
  canAccess: boolean;
  role: ChatRole;
  hasOrder: boolean;
  hasRedeemed: boolean;
  needsRedeem: boolean;
};

export type ChatMessage = {
  id: string;
  sender: ChatSender;
  body: string;
  authorName: string | null;
  createdAt: string;
  isOwn: boolean;
};
