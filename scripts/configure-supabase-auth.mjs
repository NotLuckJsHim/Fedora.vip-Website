#!/usr/bin/env node
/**
 * Applies Fedora.vip auth settings + branded email templates to Supabase.
 *
 *   SUPABASE_ACCESS_TOKEN  — https://supabase.com/dashboard/account/tokens
 *   RESEND_API_KEY         — optional; enables custom SMTP via Resend
 *   SMTP_ADMIN_EMAIL       — optional; e.g. auth@fedora.vip (verified in Resend)
 *   SMTP_SENDER_NAME       — optional; default Fedora.vip
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_REF = 'ffxftuwgypjecrxsjtjs';
const __dirname = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(__dirname, '..', 'supabase', 'email-templates');

const token = process.env.SUPABASE_ACCESS_TOKEN?.trim();
if (!token) {
  console.error('Set SUPABASE_ACCESS_TOKEN (Supabase dashboard → Account → Access tokens).');
  process.exit(1);
}

function readTemplate(name) {
  return readFileSync(join(templatesDir, name), 'utf8');
}

const confirmHtml = readTemplate('confirm-signup.html');
const magicHtml = readTemplate('magic-link.html');

const body = {
  site_url: 'https://fedora.vip',
  uri_allow_list: [
    'https://fedora.vip/**',
    'https://fedora.vip/auth/callback',
    'https://fedora.vip/discord-callback',
    'http://localhost:5173/**',
    'http://localhost:5173/auth/callback',
    'http://localhost:5173/discord-callback',
    'http://localhost:5174/**',
    'http://localhost:5174/auth/callback',
  ].join('\n'),
  external_email_enabled: true,
  disable_signup: false,
  mailer_autoconfirm: false,
  mailer_subjects_confirmation: 'Confirm your Fedora.vip account',
  mailer_templates_confirmation_content: confirmHtml,
  mailer_subjects_magic_link: 'Sign in to Fedora.vip',
  mailer_templates_magic_link_content: magicHtml,
};

const resendKey = process.env.RESEND_API_KEY?.trim();
const smtpEmail = process.env.SMTP_ADMIN_EMAIL?.trim();
const smtpName = process.env.SMTP_SENDER_NAME?.trim() || 'Fedora.vip';

if (resendKey && smtpEmail) {
  body.smtp_host = 'smtp.resend.com';
  body.smtp_port = 465;
  body.smtp_user = 'resend';
  body.smtp_pass = resendKey;
  body.smtp_admin_email = smtpEmail;
  body.smtp_sender_name = smtpName;
  console.log('Including Resend SMTP for', smtpEmail);
} else if (resendKey || smtpEmail) {
  console.warn('Set both RESEND_API_KEY and SMTP_ADMIN_EMAIL to configure Resend SMTP.');
}

const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`, {
  method: 'PATCH',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

const text = await res.text();
if (!res.ok) {
  console.error(`Failed (${res.status}):`, text);
  process.exit(1);
}

const out = JSON.parse(text);
console.log('Auth config updated for', PROJECT_REF);
console.log('Confirmation subject:', out.mailer_subjects_confirmation ?? '(set)');
console.log('SMTP host:', out.smtp_host ?? '(default Supabase mailer)');
