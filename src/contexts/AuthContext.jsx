import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [needsProfileSetup, setNeedsProfileSetup] = useState(false);

  /* --------------------------------------------------
     BOOTSTRAP AUTH (RUNS ONCE)
  -------------------------------------------------- */
  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      setLoading(true);

      const { data: { session } } = await supabase.auth.getSession();

      if (!mounted) return;

      if (session?.user) {
        setUser(session.user);
        await ensureProfile(session.user);
      } else {
        setUser(null);
        setProfile(null);
        setNeedsProfileSetup(false);
      }

      setLoading(false);
    };

    bootstrap();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
          setNeedsProfileSetup(false);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  /* --------------------------------------------------
     ENSURE PROFILE EXISTS (NO LOADING HERE)
  -------------------------------------------------- */
  const ensureProfile = async (authUser) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.error('Profile fetch error:', error);
      return;
    }

    if (data) {
      setProfile(data);
      setNeedsProfileSetup(false);
    } else {
      // Google OAuth first-time login
      setProfile(null);
      setNeedsProfileSetup(true);
    }
  };

  /* --------------------------------------------------
     COMPLETE PROFILE (GOOGLE FIRST LOGIN)
  -------------------------------------------------- */
  const completeProfileSetup = async ({ username, name, city }) => {
    const { data, error } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        username,
        name,
        city,
      })
      .select()
      .single();

    if (error) {
      console.error('Profile creation error:', error);
      return { error };
    }

    setProfile(data);
    setNeedsProfileSetup(false);
    return { data };
  };

  /* --------------------------------------------------
     AUTH ACTIONS
  -------------------------------------------------- */
  const signIn = (email, password) =>
    supabase.auth.signInWithPassword({ email, password });

  const signUp = (email, password, metadata) =>
    supabase.auth.signUp({
      email,
      password,
      options: { data: metadata },
    });

  const signInWithGoogle = () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setNeedsProfileSetup(false);
  };

  const updateProfile = async (updates) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single();

    if (error) return { error };

    setProfile(data);
    return { data };
  };

  /* --------------------------------------------------
     CONTEXT VALUE
  -------------------------------------------------- */
  const value = {
    user,
    profile,
    loading,
    needsProfileSetup,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    updateProfile,
    completeProfileSetup,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
