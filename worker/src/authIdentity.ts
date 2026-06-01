import {
  extractBearerToken,
  isAllowedSupabaseUrl,
  isValidEmail,
} from './security';
import type { AuthEmailEnv } from './authEmail';
import { verifyDiscordEmail } from './authEmail';

export type UserIdentity = {
  accountId: string;
  email: string;
  provider: 'email' | 'discord';
};

export async function getUserIdentity(
  request: Request,
  env: AuthEmailEnv,
): Promise<UserIdentity | null> {
  if (!env.SUPABASE_ANON_KEY || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return null;
  }

  const token = extractBearerToken(request);
  if (token) {
    const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });

    if (!res.ok) return null;
    const user = (await res.json()) as { id?: string; email?: string };
    const email = user.email?.trim().toLowerCase() ?? '';
    const id = user.id?.trim();
    if (!id || !isValidEmail(email)) return null;
    return { accountId: id, email, provider: 'email' };
  }

  const discordId = request.headers.get('X-Fedora-Discord-Id')?.trim();
  const discordEmail = request.headers.get('X-Fedora-Discord-Email')?.trim().toLowerCase();
  if (!discordId || !discordEmail || !isValidEmail(discordEmail)) {
    return null;
  }

  const verified = await verifyDiscordEmail(env, discordId, discordEmail);
  if (!verified) return null;
  return { accountId: `discord:${discordId}`, email: discordEmail, provider: 'discord' };
}
