import { avatarHue, initialsFromName } from '../../lib/chatAvatar';
import type { ChatMessage } from '../../types/chat';

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
    if (sameDay) {
      return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    }
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function authorName(msg: ChatMessage, viewerLabel: string) {
  if (msg.isOwn) return viewerLabel;
  if (msg.authorName?.trim()) return msg.authorName.trim();
  if (msg.sender === 'staff') return 'Fedora Staff';
  if (msg.sender === 'client') return 'Client';
  return 'Fedora';
}

type Props = {
  message: ChatMessage;
  viewerLabel: string;
  viewerAvatarUrl?: string | null;
};

export function DiscordMessageRow({ message, viewerLabel, viewerAvatarUrl }: Props) {
  if (message.sender === 'system') {
    return (
      <div className="discord-msg discord-msg--system">
        <div className="discord-msg__system-pill">
          <span>{message.body}</span>
        </div>
      </div>
    );
  }

  const name = authorName(message, viewerLabel);
  const hue = avatarHue(name);
  const staff = message.sender === 'staff';
  const showAvatar = viewerAvatarUrl && message.isOwn;

  return (
    <article
      className={`discord-msg ${message.isOwn ? 'discord-msg--own' : ''} ${staff ? 'discord-msg--staff' : ''}`}
    >
      <div className="discord-msg__avatar-wrap" aria-hidden>
        <div className="discord-msg__avatar" style={{ background: `hsl(${hue} 48% 32%)` }}>
          {showAvatar ? (
            <img src={viewerAvatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            initialsFromName(name)
          )}
        </div>
      </div>
      <div className="discord-msg__body">
        <header className="discord-msg__head">
          <span
            className={`discord-msg__author ${staff ? 'discord-msg__author--staff' : ''} ${message.isOwn ? 'discord-msg__author--you' : ''}`}
          >
            {name}
          </span>
          {message.isOwn && <span className="discord-msg__badge">Client</span>}
          <time className="discord-msg__time" dateTime={message.createdAt}>
            {formatTime(message.createdAt)}
          </time>
        </header>
        <p className="discord-msg__text">{message.body}</p>
      </div>
    </article>
  );
}
