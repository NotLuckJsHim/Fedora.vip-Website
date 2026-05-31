import { DISCORD_INVITE_CODE } from './config';

type DiscordInviteResponse = {
  approximate_presence_count?: number;
};

type ActiveUsersPayload = {
  active?: number;
  activeUsers?: number;
  count?: number;
  online?: number;
};

const CUSTOM_STATS_URL = import.meta.env.VITE_ACTIVE_USERS_URL?.trim();

export function formatOnlineCount(count: number): string {
  if (count >= 10_000) {
    return `${Math.round(count / 1000)}k`;
  }
  if (count >= 1_000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return count.toLocaleString();
}

function parseActiveCount(data: ActiveUsersPayload): number | null {
  const candidates = [data.active, data.activeUsers, data.count, data.online];
  for (const value of candidates) {
    if (typeof value === 'number' && value >= 0) {
      return value;
    }
  }
  return null;
}

async function fetchCustomActiveUsers(): Promise<number | null> {
  if (!CUSTOM_STATS_URL) return null;

  try {
    const res = await fetch(CUSTOM_STATS_URL, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as ActiveUsersPayload;
    return parseActiveCount(data);
  } catch {
    return null;
  }
}

export async function fetchDiscordOnlineCount(): Promise<number | null> {
  const endpoints = [
    `https://discord.com/api/v10/invites/${DISCORD_INVITE_CODE}?with_counts=true`,
    `/api/discord-stats`,
  ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) continue;

      const data = (await res.json()) as DiscordInviteResponse;
      const count = data.approximate_presence_count;
      if (typeof count === 'number' && count >= 0) {
        return count;
      }
    } catch {
      // try next endpoint (direct API or dev proxy)
    }
  }

  return null;
}

/** Discord online count, or your own API via VITE_ACTIVE_USERS_URL */
export async function fetchActiveUsers(): Promise<number | null> {
  const custom = await fetchCustomActiveUsers();
  if (custom !== null) return custom;
  return fetchDiscordOnlineCount();
}
