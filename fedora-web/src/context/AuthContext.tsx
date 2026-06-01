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
import type { UserProfile } from '../types/auth';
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

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  signUp: (email: string, password: string, displayName?: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'display_name' | 'username' | 'bio'>>) => Promise<{ error: string | null }>;
  uploadAvatar: (file: File) => Promise<{ error: string | null; url?: string }>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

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
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!user?.id) {
      setProfile(null);
      return;
    }
    const next = await loadProfile(user.id);
    setProfile(next);
  }, [user?.id]);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user?.id) {
      setProfile(null);
      return;
    }
    void loadProfile(user.id).then(setProfile);
  }, [user?.id]);

  const signUp = useCallback(
    async (email: string, password: string, displayName?: string) => {
      if (!supabase) return { error: 'Auth is not configured.' };

      const emailErr = validateEmail(email);
      if (emailErr) return { error: emailErr };
      const passErr = validatePassword(password, true);
      if (passErr) return { error: passErr };
      if (displayName) {
        const nameErr = validateDisplayName(displayName);
        if (nameErr) return { error: nameErr };
      }

      const { error } = await supabase.auth.signUp({
        email: normalizeEmail(email),
        password,
        options: {
          data: displayName?.trim()
            ? { display_name: displayName.trim().slice(0, 40) }
            : undefined,
        },
      });
      return { error: error?.message ?? null };
    },
    [],
  );

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Auth is not configured.' };

    const emailErr = validateEmail(email);
    if (emailErr) return { error: emailErr };
    const passErr = validatePassword(password);
    if (passErr) return { error: passErr };

    const { error } = await supabase.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, 'display_name' | 'username' | 'bio'>>) => {
      if (!supabase || !user) return { error: 'Not signed in.' };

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
        .eq('id', user.id);

      if (error) return { error: error.message };
      await refreshProfile();
      return { error: null };
    },
    [user, refreshProfile],
  );

  const uploadAvatar = useCallback(
    async (file: File) => {
      if (!supabase || !user) return { error: 'Not signed in.' };

      const fileErr = validateAvatarFile(file);
      if (fileErr) return { error: fileErr };

      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? ext : 'jpg';
      const path = `${user.id}/avatar.${safeExt === 'jpeg' ? 'jpg' : safeExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) return { error: uploadError.message };

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path);
      const avatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const { error: profileError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (profileError) return { error: profileError.message };
      await refreshProfile();
      return { error: null, url: avatarUrl };
    },
    [user, refreshProfile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user,
      profile,
      signUp,
      signIn,
      signOut,
      refreshProfile,
      updateProfile,
      uploadAvatar,
    }),
    [
      loading,
      session,
      user,
      profile,
      signUp,
      signIn,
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
