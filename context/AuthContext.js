// context/AuthContext.js
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { auth } from '../utils/firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { isOnboardingDone } from '../utils/storage';

const AuthContext = createContext({});

export function AuthProvider({ children, setColorScheme }) {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [inFlight, setInFlight] = useState(false); // <- eşzamanlı çağrıları kilitle

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const done = await isOnboardingDone();
        setShowOnboarding(!done);
      } else {
        setShowOnboarding(false);
      }
      setBootstrapped(true);
    });
    return () => unsub();
  }, []);

  const login = async (email, password) => {
    if (inFlight) return;
    const em = (email || '').trim().toLowerCase();
    if (!em || !password) {
      Alert.alert(t('login'), t('auth.fill_email_password'));
      return;
    }
    try {
      setInFlight(true);
      await signInWithEmailAndPassword(auth, em, password);
    } catch (e) {
      Alert.alert(t('login'), mapAuthError(e, t));
      throw e;
    } finally {
      setInFlight(false);
    }
  };

  const register = async (email, password) => {
    if (inFlight) return;
    const em = (email || '').trim().toLowerCase();
    if (!em || !password) {
      Alert.alert(t('register'), t('auth.fill_email_password'));
      return;
    }
    if (password.length < 6) {
      Alert.alert(t('register'), t('auth.weak_password'));
      return;
    }
    try {
      setInFlight(true);
      await createUserWithEmailAndPassword(auth, em, password);
      // onboarding flag'i onAuthStateChanged içinde kontrol ediliyor
    } catch (e) {
      Alert.alert(t('register'), mapAuthError(e, t));
      throw e;
    } finally {
      setInFlight(false);
    }
  };

  const resetPassword = async (email) => {
    const em = (email || '').trim().toLowerCase();
    if (!em) {
      Alert.alert(t('forgot_password'), t('auth.enter_email'));
      return;
    }
    try {
      await sendPasswordResetEmail(auth, em);
      Alert.alert(t('forgot_password'), t('auth.reset_sent'));
    } catch (e) {
      Alert.alert(t('forgot_password'), mapAuthError(e, t));
      throw e;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // sessiz geç
    }
  };

  const value = useMemo(
    () => ({
      user,
      showOnboarding,
      setShowOnboarding,
      login,
      register,
      resetPassword,
      logout,
      setColorScheme,
      bootstrapped,
      inFlight, // butonları disable etmek için dışarı veriyorum
    }),
    [user, showOnboarding, setColorScheme, bootstrapped, inFlight]
  );

  return (
    <AuthContext.Provider value={value}>
      {bootstrapped ? children : null}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

/* ------------------------ Hata haritalama (i18n) ------------------------ */
function mapAuthError(e, t) {
  const code = e?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return t('auth.invalid_email');
    case 'auth/user-disabled':
      return t('auth.user_disabled');
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return t('auth.invalid_credentials');
    case 'auth/email-already-in-use':
      return t('auth.email_in_use');
    case 'auth/weak-password':
      return t('auth.weak_password');
    case 'auth/network-request-failed':
      return t('auth.network_error');
    default:
      return t('auth.unknown');
  }
}
