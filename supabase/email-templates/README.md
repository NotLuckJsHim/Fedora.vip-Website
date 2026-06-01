# Fedora.vip auth emails (Supabase + Resend)

## Why Supabase and Resend together?

| Piece | Role |
|--------|------|
| **Supabase Auth** | Accounts, passwords, confirmation tokens, sessions. It must send the confirmation link so the token stays valid and secure. |
| **Resend** | **Delivery** — sends mail from your domain (`auth@fedora.vip`) instead of `noreply@mail.app.supabase.io`. |

You are **not** choosing one or the other. Resend replaces Supabase’s default mail server (SMTP), not Supabase Auth.

The old Worker magic-link flow called Resend’s API directly. With **email + password + confirm**, Supabase generates the link; Resend only delivers the message.

## 1. Connect Resend SMTP in Supabase

1. [Resend](https://resend.com) → verify your domain → create API key.
2. Supabase → **Authentication** → **Email** → **SMTP Settings** → enable custom SMTP:

| Field | Value |
|--------|--------|
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | Your Resend API key |
| Sender email | `auth@fedora.vip` (must be on your verified domain) |
| Sender name | `Fedora.vip` |

3. **Authentication** → **Rate limits** — raise “emails per hour” if needed after testing.

## 2. Apply branded templates

**Option A — Dashboard (no token)**  
Copy `confirm-signup.html` into **Authentication** → **Email Templates** → **Confirm signup** (HTML body).  
Set subject to: `Confirm your Fedora.vip account`

**Option B — Script (recommended)**  
From repo root:

```powershell
$env:SUPABASE_ACCESS_TOKEN = "sbp_..."   # https://supabase.com/dashboard/account/tokens
$env:RESEND_API_KEY = "re_..."           # optional: also configures SMTP
$env:SMTP_ADMIN_EMAIL = "auth@fedora.vip"
$env:SMTP_SENDER_NAME = "Fedora.vip"
npm run configure:supabase-auth
```

Templates use Supabase variables: `{{ .ConfirmationURL }}`, `{{ .Email }}`, `{{ .SiteURL }}`.
