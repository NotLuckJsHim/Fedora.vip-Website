import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icons } from '../../components/Icons';
import { DiscordMessageRow } from '../../components/dashboard/DiscordMessageRow';
import { DashboardPageHeader } from '../../components/dashboard/DashboardPageHeader';
import { useAuth } from '../../context/AuthContext';
import {
  fetchChatAccess,
  fetchChatMessages,
  redeemChatLicense,
  sendChatMessage,
} from '../../lib/chatApi';
import { DISCORD_URL } from '../../lib/config';
import type { ChatAccess, ChatMessage } from '../../types/chat';

function normalizeMessages(list: ChatMessage[], viewerName: string): ChatMessage[] {
  const viewer = viewerName.trim().toLowerCase();
  return list.map((msg) => {
    if (msg.sender === 'system') return { ...msg, isOwn: false };
    if (typeof msg.isOwn === 'boolean') return msg;
    const author = msg.authorName?.trim().toLowerCase() ?? '';
    const isOwn =
      msg.sender === 'client' &&
      (author === viewer || author === 'you' || msg.id.startsWith('test-'));
    return { ...msg, isOwn };
  });
}

export default function DashboardChat() {
  const { user, profile } = useAuth();
  const [access, setAccess] = useState<ChatAccess | null>(null);
  const [accessLoading, setAccessLoading] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [licenseDraft, setLicenseDraft] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  const displayName = profile?.display_name ?? user?.displayName ?? 'You';
  const avatarUrl = profile?.avatar_url ?? user?.avatarUrl ?? null;
  const canChat = Boolean(access?.canAccess);

  const scrollToBottom = useCallback((force = false) => {
    const el = listRef.current;
    if (!el) return;
    if (!force && !stickToBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, []);

  const onMessagesScroll = () => {
    const el = listRef.current;
    if (!el) return;
    stickToBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 72;
  };

  const loadAccess = useCallback(async () => {
    setAccessLoading(true);
    setError(null);
    const { access: next, error: err } = await fetchChatAccess();
    setAccess(next ?? null);
    if (err && !next) setError(err);
    setAccessLoading(false);
    return next;
  }, []);

  const loadMessages = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      const { messages: list, error: err } = await fetchChatMessages();
      setMessages(normalizeMessages(list, displayName));
      if (err) setError(err);
      else if (!silent) setError(null);
      if (!silent) setLoading(false);
      requestAnimationFrame(() => scrollToBottom(true));
    },
    [displayName, scrollToBottom],
  );

  useEffect(() => {
    void (async () => {
      const next = await loadAccess();
      if (next?.canAccess) {
        await loadMessages(false);
      }
    })();
  }, [loadAccess, loadMessages]);

  useEffect(() => {
    if (!canChat) return undefined;
    const interval = window.setInterval(() => {
      void loadMessages(true);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [canChat, loadMessages]);

  useEffect(() => {
    if (canChat) scrollToBottom();
  }, [messages, loading, canChat, scrollToBottom]);

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    const key = licenseDraft.trim();
    if (!key || redeeming) return;

    setRedeeming(true);
    setError(null);
    const { error: err, access: next } = await redeemChatLicense(key, displayName);
    setRedeeming(false);

    if (err) {
      setError(err);
      return;
    }

    setLicenseDraft('');
    setAccess(next ?? null);
    if (next?.canAccess) {
      await loadMessages(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;

    const optimistic: ChatMessage = {
      id: `pending-${Date.now()}`,
      sender: 'client',
      body: text,
      authorName: displayName,
      createdAt: new Date().toISOString(),
      isOwn: true,
    };

    setDraft('');
    setSending(true);
    setError(null);
    stickToBottomRef.current = true;
    setMessages((prev) => [...prev, optimistic]);

    const { error: err, message } = await sendChatMessage(text, displayName);
    setSending(false);

    if (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setDraft(text);
      setError(err);
      return;
    }

    if (message) {
      setMessages((prev) =>
        prev.map((m) => (m.id === optimistic.id ? { ...message, isOwn: true } : m)),
      );
    } else {
      await loadMessages(true);
    }
  };

  const showGate = !accessLoading && !canChat;

  return (
    <div className="dash-panel dash-panel--discord">
      <DashboardPageHeader
        eyebrow="Chat"
        title="general"
        description="A normal channel for Fedora clients — chat about anything."
      />

      <div className="discord-app">
        <aside className="discord-sidebar" aria-label="Channels">
          <div className="discord-sidebar__head">
            <span className="discord-sidebar__dot" aria-hidden />
            <div>
              <span className="discord-sidebar__server">Fedora.vip</span>
              <span className="discord-sidebar__sub">Community</span>
            </div>
          </div>
          <div className="discord-sidebar__section">
            <p className="discord-sidebar__label">Channels</p>
            <button type="button" className="discord-channel discord-channel--active" aria-current="page">
              <span className="discord-channel__hash" aria-hidden>
                #
              </span>
              <span>general</span>
            </button>
          </div>
          {canChat && (
            <div className="discord-sidebar__foot">
              <span className="discord-sidebar__role">Client</span>
            </div>
          )}
        </aside>

        <div className="discord-main">
          <header className="discord-topbar">
            <span className="discord-topbar__hash" aria-hidden>
              #
            </span>
            <h1 className="discord-topbar__title">general</h1>
            <span className="discord-topbar__topic">Clients only</span>
          </header>

          {accessLoading && (
            <div className="discord-center">
              <div className="dash-loading__spinner" />
              <p>Connecting to chat…</p>
            </div>
          )}

          {showGate && (
            <div className="discord-center discord-center--gate">
              <div className="discord-gate">
                <div className="discord-gate__glow" aria-hidden />
                <Icons.License size={28} className="relative text-brand" aria-hidden />
                <h2>Join #general</h2>
                <p>
                  This channel is for clients only. Place an order on this email or redeem your license
                  key to get access.
                </p>
                <form className="discord-gate__form" onSubmit={handleRedeem}>
                  <input
                    type="text"
                    className="input w-full font-mono text-sm"
                    placeholder="FEDORA-XXXX-XXXX-XXXX"
                    value={licenseDraft}
                    onChange={(e) => setLicenseDraft(e.target.value)}
                    autoComplete="off"
                    disabled={redeeming}
                    aria-label="License key"
                  />
                  <button
                    type="submit"
                    className="btn-primary w-full justify-center"
                    disabled={redeeming || !licenseDraft.trim()}
                  >
                    {redeeming ? 'Redeeming…' : 'Redeem license'}
                  </button>
                </form>
                <div className="discord-gate__links">
                  <Link to="/dashboard/orders">Orders</Link>
                  <Link to="/dashboard/licenses">License keys</Link>
                </div>
                {error && <p className="discord-gate__error">{error}</p>}
              </div>
            </div>
          )}

          {canChat && (
            <>
              <div
                ref={listRef}
                className="discord-feed"
                onScroll={onMessagesScroll}
                aria-live="polite"
              >
                {loading && (
                  <div className="discord-center discord-center--inline">
                    <div className="dash-loading__spinner" />
                  </div>
                )}

                {!loading && error && messages.length === 0 && (
                  <div className="discord-center discord-center--inline">
                    <p className="discord-gate__error">{error}</p>
                    <button type="button" className="btn-secondary" onClick={() => void loadMessages(false)}>
                      Retry
                    </button>
                  </div>
                )}

                {!loading && messages.length > 0 && (
                  <div className="discord-feed__list">
                    {messages.map((msg) => (
                      <DiscordMessageRow
                        key={msg.id}
                        message={msg}
                        viewerLabel={displayName}
                        viewerAvatarUrl={avatarUrl}
                      />
                    ))}
                  </div>
                )}

                {!loading && messages.length === 0 && !error && (
                  <div className="discord-welcome">
                    <div className="discord-welcome__icon" aria-hidden>
                      #
                    </div>
                    <p className="discord-welcome__eyebrow">Welcome</p>
                    <h2>#general</h2>
                    <p>This is the beginning of the channel. Say hi.</p>
                  </div>
                )}
              </div>

              {error && messages.length > 0 && (
                <p className="discord-inline-error" role="alert">
                  {error}
                </p>
              )}

              <form className="discord-composer" onSubmit={handleSend}>
                <label htmlFor="discord-message-input" className="sr-only">
                  Message #general
                </label>
                <input
                  id="discord-message-input"
                  type="text"
                  className="input discord-composer__input"
                  placeholder="Message #general"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={2000}
                  disabled={sending}
                  autoComplete="off"
                />
                <button
                  type="submit"
                  className="btn-primary discord-composer__send"
                  disabled={sending || !draft.trim()}
                  aria-label="Send message"
                >
                  {sending ? '…' : 'Send'}
                </button>
              </form>
            </>
          )}

          {!accessLoading && !canChat && !showGate && error && (
            <div className="discord-center">
              <p className="discord-gate__error">{error}</p>
              <button type="button" className="btn-secondary" onClick={() => void loadAccess()}>
                Retry
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="discord-footnote">
        <Link to="/dashboard/orders">Orders</Link> ·{' '}
        <Link to="/dashboard/licenses">Keys</Link> ·{' '}
        <a href={DISCORD_URL} target="_blank" rel="noreferrer">
          Discord
        </a>
      </p>
    </div>
  );
}
