import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { AuthUser, UserProfile } from '../types/auth';
import { requestMagicLink } from '../lib/authApi';
import {
  clearDiscordSession,
  readDiscordSession,
  startDiscordLogin,
  type FedoraDiscordSession,
} from '../lib/discordAuth';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  sanitizeProfilePatch,
  validateAvatarFile,
  validateBio,
  validateDisplayName,
  validateEmail,
  validateUsername,
} from '../lib/validation';

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: AuthUser | null;
  profile: UserProfile | null;
  isDiscord: boolean;
  sendMagicLink: (
    email: string,
    options?: { signup?: boolean; displayName?: string },
  ) => Promise<{ error: string | null; message?: string }>;
  signInWithDiscord: (postLoginPath?: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'display_name' | 'username' | 'bio'>>,
  ) => Promise<{ error: string | null }>;
  uploadAvatar: (file: File) => Promise<{ error: string | null; url?: string }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapDiscordSession(session: FedoraDiscordSession): AuthUser {
  return {
    id: session.userId,
    email: session.user.email,
    displayName: session.user.global_name || session.user.username || 'User',
    avatarUrl: session.user.avatar_url,
    provider: 'discord',
  };
}

function mapSupabaseUser(user: User): AuthUser {
  const meta = user.user_metadata as { display_name?: string; avatar_url?: string } | undefined;
  return {
    id: user.id,
    email: user.email ?? null,
    displayName: meta?.display_name || user.email?.split('@')[0] || 'User',
    avatarUrl: meta?.avatar_url ?? null,
    provider: 'email',
  };
}

async function loadProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name, avatar_url, bio, updated_at')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) return null;
  return data as UserProfile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [discordSession, setDiscordSession] = useState<FedoraDiscordSession | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const syncAuthFromStorage = useCallback(() => {
    setDiscordSession(readDiscordSession());
  }, []);

  const authUser = useMemo<AuthUser | null>(() => {
    if (supabaseUser) return mapSupabaseUser(supabaseUser);
    if (discordSession) return mapDiscordSession(discordSession);
    return null;
  }, [supabaseUser, discordSession]);

  const refreshProfile = useCallback(async () => {
    if (!supabaseUser?.id) {
      setProfile(null);
      return;
    }
    const next = await loadProfile(supabaseUser.id);
    setProfile(next);
  }, [supabaseUser?.id]);

  useEffect(() => {
    syncAuthFromStorage();

    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setSupabaseUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setSupabaseUser(nextSession?.user ?? null);
      setLoading(false);
    });

    const onAuthChanged = () => syncAuthFromStorage();
    window.addEventListener('fedora-auth-changed', onAuthChanged);

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
      window.removeEventListener('fedora-auth-changed', onAuthChanged);
    };
  }, [syncAuthFromStorage]);

  useEffect(() => {
    if (!supabaseUser?.id) {
      setProfile(null);
      return;
    }
    void loadProfile(supabaseUser.id).then(setProfile);
  }, [supabaseUser?.id]);

  const sendMagicLink = useCallback(
    async (email: string, options?: { signup?: boolean; displayName?: string }) => {
      const emailErr = validateEmail(email);
      if (emailErr) return { error: emailErr };

      if (options?.displayName) {
        const nameErr = validateDisplayName(options.displayName);
        if (nameErr) return { error: nameErr };
      }

      const result = await requestMagicLink(email, options);
      if (result.error) return { error: result.error };
      return { error: null, message: result.message };
    },
    [],
  );

  const signInWithDiscord = useCallback(async (postLoginPath = '/dashboard') => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSupabaseUser(null);
    setSession(null);
    return startDiscordLogin(postLoginPath);
  }, []);

  const signOut = useCallback(async () => {
    clearDiscordSession();
    setDiscordSession(null);
    if (supabase) {
      await supabase.auth.signOut();
    }
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, 'display_name' | 'username' | 'bio'>>) => {
      if (!supabase || !supabaseUser) {
        return { error: 'Profile editing is only available for email accounts.' };
      }

      const sanitized = sanitizeProfilePatch(patch);
      if (sanitized.display_name) {
        const err = validateDisplayName(sanitized.display_name);
        if (err) return { error: err };
      }
      if (sanitized.username) {
        const err = validateUsername(sanitized.username);
        if (err) return { error: err };
      }
      if (sanitized.bio) {
        const err = validateBio(sanitized.bio);
        if (err) return { error: err };
      }

      const { error } = await supabase
        .from('profiles')
        .update({ ...sanitized, updated_at: new Date().toISOString() })
        .eq('id', supabaseUser.id);

      if (error) return { error: error.message };
      await refreshProfile();
      return { error: null };
    },
    [supabaseUser, refreshProfile],
  );

  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!supabase || !supabaseUser) {
        return { error: 'Avatar upload is only available for email accounts.' };
      }

      const fileErr = validateAvatarFile(file);
      if (fileErr) return { error: fileErr };

      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? ext : 'jpg';
      const path = `${supabaseUser.id}/avatar.${safeExt === 'jpeg' ? 'jpg' : safeExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) return { error: uploadError.message };

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
      const avatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
        .eq('id', supabaseUser.id);

      if (profileError) return { error: profileError.message };
      await refreshProfile();
      return { error: null, url: avatarUrl };
    },
    [supabaseUser, refreshProfile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user: authUser,
      profile,
      isDiscord: Boolean(discordSession && !supabaseUser),
      sendMagicLink,
      signInWithDiscord,
      signOut,
      refreshProfile,
      updateProfile,
      uploadAvatar,
    }),
    [
      loading,
      session,
      authUser,
      profile,
      discordSession,
      supabaseUser,
      sendMagicLink,
      signInWithDiscord,
      signOut,
      refreshProfile,
      updateProfile,
      uploadAvatar,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
