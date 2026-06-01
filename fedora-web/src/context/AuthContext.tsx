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
import { mapAuthErrorMessage } from '../lib/authErrors';
import {
  clearDiscordSession,
  readDiscordSession,
  startDiscordLogin,
  type FedoraDiscordSession,
} from '../lib/discordAuth';
import {
  activateTestSession,
  clearTestSession,
  isDashboardTestMode,
  isTestSessionActive,
  TEST_AUTH_USER,
  TEST_PROFILE,
} from '../lib/authTestMode';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  normalizeEmail,
  sanitizeProfilePatch,
  validateAvatarFile,
  validateBio,
  validateDisplayName,
  validateEmail,
  validatePassword,
  validateUsername,
} from '../lib/validation';

type SignUpResult = {
  error: string | null;
  needsEmailConfirmation?: boolean;
  hasSession?: boolean;
};

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: AuthUser | null;
  profile: UserProfile | null;
  isDiscord: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<SignUpResult>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signInWithDiscord: (postLoginPath?: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (
    patch: Partial<Pick<UserProfile, 'display_name' | 'username' | 'bio'>>,
  ) => Promise<{ error: string | null }>;
  uploadAvatar: (file: File) => Promise<{ error: string | null; url?: string }>;
  isTestMode: boolean;
  signInAsTestUser: () => void;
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
  const [testActive, setTestActive] = useState(() => isTestSessionActive());

  const syncAuthFromStorage = useCallback(() => {
    setDiscordSession(readDiscordSession());
    setTestActive(isTestSessionActive());
  }, []);

  const authUser = useMemo<AuthUser | null>(() => {
    if (testActive) return TEST_AUTH_USER;
    if (supabaseUser) return mapSupabaseUser(supabaseUser);
    if (discordSession) return mapDiscordSession(discordSession);
    return null;
  }, [testActive, supabaseUser, discordSession]);

  const activeProfile = testActive ? TEST_PROFILE : profile;

  const refreshProfile = useCallback(async () => {
    if (!supabaseUser?.id) {
      setProfile(null);
      return;
    }
    const next = await loadProfile(supabaseUser.id);
    setProfile(next);
  }, [supabaseUser?.id]);

  const signInAsTestUser = useCallback(() => {
    if (!isDashboardTestMode()) return;
    activateTestSession();
    setTestActive(true);
    setSupabaseUser(null);
    setSession(null);
    setDiscordSession(null);
    setProfile(TEST_PROFILE);
  }, []);

  useEffect(() => {
    syncAuthFromStorage();

    if (isTestSessionActive()) {
      setProfile(TEST_PROFILE);
      setLoading(false);
    }

    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (!isTestSessionActive()) {
        setSession(data.session);
        setSupabaseUser(data.session?.user ?? null);
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isTestSessionActive()) return;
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

  const signUp = useCallback(
    async (email: string, password: string, displayName?: string): Promise<SignUpResult> => {
      if (!supabase) return { error: 'Auth is not configured.' };

      const emailErr = validateEmail(email);
      if (emailErr) return { error: emailErr };
      const passErr = validatePassword(password, true);
      if (passErr) return { error: passErr };
      if (displayName) {
        const nameErr = validateDisplayName(displayName);
        if (nameErr) return { error: nameErr };
      }

      const { data, error } = await supabase.auth.signUp({
        email: normalizeEmail(email),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: displayName?.trim()
            ? { display_name: displayName.trim().slice(0, 40) }
            : undefined,
        },
      });

      if (error) {
        return { error: mapAuthErrorMessage(error.message) };
      }

      return {
        error: null,
        hasSession: Boolean(data.session),
        needsEmailConfirmation: !data.session,
      };
    },
    [],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Auth is not configured.' };

    const emailErr = validateEmail(email);
    if (emailErr) return { error: emailErr };
    const passErr = validatePassword(password);
    if (passErr) return { error: passErr };

    clearDiscordSession();
    setDiscordSession(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    return { error: error ? mapAuthErrorMessage(error.message) : null };
  }, []);

  const signInWithDiscord = useCallback(async (postLoginPath = '/dashboard') => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSupabaseUser(null);
    setSession(null);
    return startDiscordLogin(postLoginPath);
  }, []);

  const signOut = useCallback(async () => {
    clearTestSession();
    setTestActive(false);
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
      configured: isSupabaseConfigured || isDashboardTestMode(),
      loading,
      session,
      user: authUser,
      profile: activeProfile,
      isDiscord: Boolean(!testActive && discordSession && !supabaseUser),
      signUp,
      signIn,
      signInWithDiscord,
      signOut,
      refreshProfile,
      updateProfile,
      uploadAvatar,
      isTestMode: testActive,
      signInAsTestUser,
    }),
    [
      loading,
      session,
      authUser,
      activeProfile,
      testActive,
      discordSession,
      supabaseUser,
      signUp,
      signIn,
      signInWithDiscord,
      signOut,
      refreshProfile,
      updateProfile,
      uploadAvatar,
      signInAsTestUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
