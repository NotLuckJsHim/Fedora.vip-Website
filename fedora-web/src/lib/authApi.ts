type MagicLinkResponse = {
  ok?: boolean;
  message?: string;
  error?: string;
};

export async function requestMagicLink(
  email: string,
  options?: { signup?: boolean; displayName?: string },
): Promise<MagicLinkResponse> {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    return { error: 'Enter your email address.' };
  }

  try {
    const res = await fetch('/api/auth/magic-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({
        email: trimmed,
        signup: Boolean(options?.signup),
        displayName: options?.displayName?.trim() || undefined,
      }),
    });
    const body = (await res.json()) as MagicLinkResponse;
    if (!res.ok) {
      return { error: body.error ?? 'Could not send sign-in link.' };
    }
    return { ok: true, message: body.message ?? 'Check your email for a sign-in link.' };
  } catch {
    return { error: 'Could not reach the server. Try again.' };
  }
}
