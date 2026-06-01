import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function DashboardProfile() {
  const { user, profile, isDiscord, isTestMode, updateProfile, uploadAvatar } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(profile?.display_name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(profile?.display_name ?? '');
    setUsername(profile?.username ?? '');
    setBio(profile?.bio ?? '');
  }, [profile]);

  const avatar = profile?.avatar_url ?? user?.avatarUrl;
  const initial = (profile?.display_name ?? user?.displayName ?? 'U').charAt(0).toUpperCase();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    const { error: err } = await updateProfile({
      display_name: displayName.trim() || null,
      username: username.trim() || null,
      bio: bio.trim() || null,
    });
    setSaving(false);
    if (err) setError(err);
    else setMessage('Profile saved.');
  };

  const handleAvatar = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    const { error: err } = await uploadAvatar(file);
    setUploading(false);
    if (err) setError(err);
    else setMessage('Profile picture updated.');
  };

  return (
    <div className="dash-panel">
      <header className="dash-panel__header">
        <div>
          <p className="dash-panel__eyebrow">Profile</p>
          <h1 className="dash-panel__title">Your account</h1>
          <p className="dash-panel__desc">Update how you appear on Fedora.vip.</p>
        </div>
      </header>

      {isTestMode && (
        <div className="card mb-4 border-amber-500/25 bg-amber-500/5 p-4 text-sm text-zinc-400">
          Test mode profile — changes are not saved to the database.
        </div>
      )}

      {isDiscord && !isTestMode && (
        <div className="card mb-4 border-brand/25 bg-brand/5 p-4 text-sm text-zinc-400">
          Signed in with Discord. Avatar and name come from your Discord account. Email profile
          fields apply only to email accounts.
        </div>
      )}

      <div className="dash-profile card">
        <div className="dash-profile__avatar-section">
          <button
            type="button"
            className="dash-profile__avatar-btn"
            onClick={() => fileRef.current?.click()}
            disabled={uploading || isDiscord || isTestMode}
          >
            <div className="dash-profile__avatar">
              {avatar ? (
                <img src={avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <span className="dash-profile__avatar-edit">
              {isDiscord ? 'From Discord' : uploading ? 'Uploading…' : 'Change photo'}
            </span>
          </button>
          {!isDiscord && !isTestMode && (
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleAvatar(e.target.files?.[0])}
            />
          )}
          <p className="text-xs text-zinc-600">JPG, PNG or WebP · max 2 MB</p>
        </div>

        <form onSubmit={handleSave} className="dash-profile__form">
          <label className="auth-field">
            <span className="auth-field__label">Email</span>
            <input className="input opacity-70" value={user?.email ?? ''} disabled />
          </label>

          <label className="auth-field">
            <span className="auth-field__label">Display name</span>
            <input
              className="input"
              value={isDiscord ? user?.displayName ?? '' : displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your name"
              maxLength={40}
              disabled={isDiscord || isTestMode}
            />
          </label>

          <label className="auth-field">
            <span className="auth-field__label">Username</span>
            <input
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="fedora_player"
              maxLength={24}
              pattern="[a-zA-Z0-9_]{3,24}"
              title="3–24 characters: letters, numbers, underscore"
              disabled={isDiscord || isTestMode}
            />
          </label>

          <label className="auth-field">
            <span className="auth-field__label">Bio</span>
            <textarea
              className="input min-h-[88px] resize-y"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Optional — tell the community about yourself"
              maxLength={160}
              disabled={isDiscord || isTestMode}
            />
          </label>

          {error && <p className="auth-message auth-message--error">{error}</p>}
          {message && <p className="auth-message auth-message--success">{message}</p>}

          <button
            type="submit"
            className="btn-primary w-full sm:w-auto"
            disabled={saving || isDiscord || isTestMode}
          >
            {isTestMode ? 'Test mode' : isDiscord ? 'Discord account' : saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
