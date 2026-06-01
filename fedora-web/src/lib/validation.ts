/** Client-side input validation (defense in depth; DB constraints + RLS are authoritative). */

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const USERNAME_RE = /^[a-zA-Z0-9_]{3,24}$/;

const DISPLAY_NAME_RE = /^[\p{L}\p{N}\s._-]{1,40}$/u;

const SAFE_TEXT_RE = /^[^\x00-\x08\x0B\x0C\x0E-\x1F<>]{0,160}$/u;

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const ALLOWED_IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized || normalized.length > 254 || !EMAIL_RE.test(normalized)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validatePassword(password: string, isSignUp = false): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (password.length > 128) return 'Password is too long.';
  if (isSignUp && !/[0-9A-Za-z]/.test(password)) {
    return 'Password must include letters and numbers.';
  }
  return null;
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  if (!DISPLAY_NAME_RE.test(trimmed)) {
    return 'Display name can only use letters, numbers, spaces, and . _ -';
  }
  return null;
}

export function validateUsername(username: string): string | null {
  const trimmed = username.trim();
  if (!trimmed) return null;
  if (!USERNAME_RE.test(trimmed)) {
    return 'Username must be 3–24 characters: letters, numbers, underscore only.';
  }
  return null;
}

export function validateBio(bio: string): string | null {
  if (!bio.trim()) return null;
  if (!SAFE_TEXT_RE.test(bio)) {
    return 'Bio contains invalid characters.';
  }
  return null;
}

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Only JPG, PNG, WebP, or GIF images are allowed.';
  }
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_IMAGE_EXT.has(ext)) {
    return 'Invalid file extension.';
  }
  if (file.size > 2 * 1024 * 1024) {
    return 'Image must be under 2 MB.';
  }
  return null;
}

export function sanitizeProfilePatch(patch: {
  display_name?: string | null;
  username?: string | null;
  bio?: string | null;
}): { display_name?: string | null; username?: string | null; bio?: string | null } {
  const out: { display_name?: string | null; username?: string | null; bio?: string | null } =
    {};

  if (patch.display_name !== undefined) {
    const v = patch.display_name?.trim() ?? '';
    out.display_name = v || null;
  }
  if (patch.username !== undefined) {
    const v = patch.username?.trim() ?? '';
    out.username = v || null;
  }
  if (patch.bio !== undefined) {
    const v = patch.bio?.trim() ?? '';
    out.bio = v || null;
  }

  return out;
}
