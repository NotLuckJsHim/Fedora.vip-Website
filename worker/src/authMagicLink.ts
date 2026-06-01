import {
  applySecurityHeaders,
  checkRateLimit,
  corsHeaders,
  getClientIp,
  isAllowedSupabaseUrl,
  isValidEmail,
} from './security';
import type { Env } from './index';
import { sendResendEmail } from './resendMail';

type GenerateLinkResponse = {
  action_link?: string;
  email_otp?: string;
};

function authJson(data: unknown, status: number, request: Request): Response {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  const cors = new Headers(corsHeaders(request));
  cors.forEach((v, k) => headers.set(k, v));
  applySecurityHeaders(headers, true);
  return new Response(JSON.stringify(data), { status, headers });
}

function siteOrigin(request: Request, env: Env): string {
  const configured = env.SITE_URL?.trim().replace(/\/$/, '');
  if (configured) return configured;

  const origin = request.headers.get('Origin')?.trim();
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin.replace(/\/$/, '');
  }

  return 'https://fedora.vip';
}

async function generateSupabaseMagicLink(
  env: Env,
  email: string,
  redirectTo: string,
  signup: boolean,
  displayName?: string,
): Promise<{ link: string } | { error: string }> {
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceKey || !env.SUPABASE_URL || !isAllowedSupabaseUrl(env.SUPABASE_URL)) {
    return { error: 'Auth is not configured.' };
  }

  const body: Record<string, unknown> = {
    type: signup ? 'signup' : 'magiclink',
    email,
    options: {
      redirect_to: redirectTo,
    },
  };

  if (signup && displayName) {
    (body.options as Record<string, unknown>).data = {
      display_name: displayName.slice(0, 40),
    };
  }

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const text = await res.text();
  let payload: GenerateLinkResponse & { msg?: string; error?: string };
  try {
    payload = JSON.parse(text) as GenerateLinkResponse & { msg?: string; error?: string };
  } catch {
    return { error: 'Could not create sign-in link.' };
  }

  if (!res.ok) {
    console.error('Supabase generate_link', res.status, text.slice(0, 200));
    return { error: payload.msg ?? payload.error ?? 'Could not create sign-in link.' };
  }

  const link = payload.action_link?.trim();
  if (!link) {
    return { error: 'Could not create sign-in link.' };
  }

  return { link };
}

function buildEmailHtml(link: string, signup: boolean): string {
  const heading = signup ? 'Confirm your Fedora.vip account' : 'Sign in to Fedora.vip';
  const lead = signup
    ? 'Click the button below to finish creating your account. This link expires soon.'
    : 'Click the button below to sign in. This link expires soon.';

  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#070d1c;font-family:Inter,Segoe UI,sans-serif;color:#e4e4e7;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#070d1c;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:480px;background:#0b1730;border:1px solid rgba(56,189,248,0.25);border-radius:16px;padding:28px 24px;">
          <tr><td style="font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#7dd3fc;">Fedora.vip</td></tr>
          <tr><td style="padding-top:12px;font-size:22px;font-weight:700;color:#fafafa;">${heading}</td></tr>
          <tr><td style="padding-top:10px;font-size:15px;line-height:1.55;color:#a1a1aa;">${lead}</td></tr>
          <tr><td style="padding-top:24px;">
            <a href="${link}" style="display:inline-block;background:linear-gradient(180deg,#7dd3fc,#0ea5e9);color:#0c4a6e;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px;">Continue to Fedora.vip</a>
          </td></tr>
          <tr><td style="padding-top:20px;font-size:12px;line-height:1.5;color:#71717a;">If you did not request this, you can ignore this email.</td></tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function handleMagicLink(request: Request, env: Env): Promise<Response> {
  if (!env.RESEND_API_KEY?.trim()) {
    return authJson({ error: 'Email sign-in is not configured.' }, 503, request);
  }

  if (
    !env.SUPABASE_URL ||
    !env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    !isAllowedSupabaseUrl(env.SUPABASE_URL)
  ) {
    return authJson({ error: 'Auth is not configured.' }, 503, request);
  }

  const ip = getClientIp(request);
  if (!(await checkRateLimit(env, `ip:${ip}`, 20, 60))) {
    return authJson({ error: 'Too many requests. Try again later.' }, 429, request);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return authJson({ error: 'Invalid request body.' }, 400, request);
  }

  const email = String((payload as { email?: unknown })?.email ?? '')
    .trim()
    .toLowerCase();
  if (!isValidEmail(email)) {
    return authJson({ error: 'Enter a valid email address.' }, 400, request);
  }

  if (!(await checkRateLimit(env, `magic:${email}`, 5, 600))) {
    return authJson({ error: 'Too many emails sent. Wait a few minutes and try again.' }, 429, request);
  }

  const signup = Boolean((payload as { signup?: unknown })?.signup);
  const displayName =
    typeof (payload as { displayName?: unknown })?.displayName === 'string'
      ? (payload as { displayName: string }).displayName.trim().slice(0, 40)
      : undefined;

  const redirectTo = `${siteOrigin(request, env)}/auth/callback`;
  const generated = await generateSupabaseMagicLink(env, email, redirectTo, signup, displayName);
  if ('error' in generated) {
    return authJson({ error: generated.error }, 502, request);
  }

  const subject = signup ? 'Confirm your Fedora.vip account' : 'Your Fedora.vip sign-in link';
  const sent = await sendResendEmail(env, {
    to: email,
    subject,
    html: buildEmailHtml(generated.link, signup),
    text: `${subject}\n\n${generated.link}\n`,
  });

  if (!sent.ok) {
    return authJson({ error: sent.error }, 502, request);
  }

  return authJson({ ok: true, message: 'Check your email for a sign-in link.' }, 200, request);
}
