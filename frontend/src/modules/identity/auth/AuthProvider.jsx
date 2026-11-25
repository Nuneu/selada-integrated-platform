import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { supabase, supabaseConfigError } from './supabase.js';
import { getProfile } from '../api/index.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(Boolean(supabase));
  const [profileError, setProfileError] = useState('');
  const currentUserId = useRef(null);

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setError('');
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      else setSession(data.session);
      setLoading(false);
    }).catch((sessionError) => {
      if (!active) return;
      setError(sessionError.message || 'Sesi tidak dapat diperiksa. Silakan coba lagi.');
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user?.id;
  currentUserId.current = userId;

  const refreshProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setProfileLoading(false);
      setProfileError('');
      return null;
    }

    setProfileLoading(true);
    setProfileError('');
    try {
      const nextProfile = await getProfile(userId);
      if (currentUserId.current !== userId) return null;
      if (!nextProfile) {
        const message = 'Profil akun tidak ditemukan. Hubungi administrator.';
        setProfile(null);
        setProfileError(message);
        const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
        if (signOutError) setProfileError(`${message} Logout otomatis gagal: ${signOutError.message}`);
        return null;
      }

      if (!nextProfile.is_active) {
        const message = 'Akun ini tidak aktif. Hubungi administrator.';
        setProfile(null);
        setProfileError(message);
        const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
        if (signOutError) setProfileError(`${message} Logout otomatis gagal: ${signOutError.message}`);
        return null;
      }

      setProfile(nextProfile);
      return nextProfile;
    } catch (profileLoadError) {
      if (currentUserId.current !== userId) return null;
      setProfile(null);
      setProfileError(profileLoadError.message || 'Profil tidak dapat dimuat. Silakan coba lagi.');
      return null;
    } finally {
      if (currentUserId.current === userId) setProfileLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setProfileError('');
      setProfileLoading(false);
      return;
    }
    refreshProfile();
  }, [userId, refreshProfile]);

  const signIn = useCallback(async (email, password) => {
    if (!supabase) throw new Error(supabaseConfigError);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) throw signInError;
    return data;
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) throw new Error(supabaseConfigError);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw signOutError;
  }, []);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    session,
    profile,
    loading,
    profileLoading,
    error,
    profileError,
    configurationError: supabaseConfigError,
    refreshProfile,
    signIn,
    signOut,
  }), [session, profile, loading, profileLoading, error, profileError, refreshProfile, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return context;
}
