export type ResendEnv = {
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
};

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export async function sendResendEmail(
  env: ResendEnv,
  input: SendEmailInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: 'Email is not configured.' };
  }

  const from = env.RESEND_FROM?.trim() || 'Fedora.vip <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!res.ok) {
    let detail = '';
    try {
      const body = (await res.json()) as { message?: string };
      detail = body.message ?? '';
    } catch {
      /* ignore */
    }
    console.error('Resend error', res.status, detail);
    return { ok: false, error: 'Could not send email. Try again later.' };
  }

  return { ok: true };
}
