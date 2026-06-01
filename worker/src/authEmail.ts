import { extractBearerToken, isAllowedSupabaseUrl, isValidEmail } from './security';

export type AuthEmailEnv = {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
};

export async function verifyDiscordEmail(
  env: AuthEmailEnv,
  discordId: string,
  email: string,
): Promise<boolean> {
  const url = new URL(`${env.SUPABASE_URL}/rest/v1/users`);
  url.searchParams.set('id', `eq.${discordId}`);
  url.searchParams.set('select', 'discord_email');

  const res = await fetch(url.toString(), {
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) return false;
  const rows = (await res.json()) as { discord_email?: string }[];
  const stored = rows[0]?.discord_email?.trim().toLowerCase();
  return Boolean(stored && stored === email.trim().toLowerCase());
}

export async function getUserEmail(request: Request, env: AuthEmailEnv): Promise<string | null> {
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
    const user = (await res.json()) as { email?: string };
    const email = user.email?.trim().toLowerCase() ?? '';
    return isValidEmail(email) ? email : null;
  }

  const discordId = request.headers.get('X-Fedora-Discord-Id')?.trim();
  const discordEmail = request.headers.get('X-Fedora-Discord-Email')?.trim().toLowerCase();
  if (!discordId || !discordEmail || !isValidEmail(discordEmail)) {
    return null;
  }

  const verified = await verifyDiscordEmail(env, discordId, discordEmail);
  return verified ? discordEmail : null;
}
