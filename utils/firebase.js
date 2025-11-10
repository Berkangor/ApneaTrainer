// utils/firebase.js
import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth'; // fallback için
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- SENİN KONFİĞİN ---
const firebaseConfig = {
  apiKey: 'AIzaSyAAcK-uL6csoHOoOAW81lbPiL-4k55lKD8',
  authDomain: 'apneatrainer.firebaseapp.com',
  projectId: 'apneatrainer',
  storageBucket: 'apneatrainer.firebasestorage.app',
  messagingSenderId: '858165409625',
  appId: '1:858165409625:web:c71fc89300a268b5e07e48',
  measurementId: 'G-5QWBHHQ1YC',
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// ---- Auth: RN kalıcı oturum (varsa) + güvenli fallback ----
let auth;
try {
  // firebase 10+ ile mevcut; eski sürümde import hatasını önlemek için require
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const rn = require('firebase/auth/react-native');

  auth = rn.initializeAuth(app, {
    persistence: rn.getReactNativePersistence(AsyncStorage),
  });

  // İstersen emülatör bağla (ENV ile kontrol et)
  if (__DEV__ && process.env.EXPO_PUBLIC_USE_AUTH_EMULATOR === '1') {
    // iOS simulator/genelde localhost, Android emulator için 10.0.2.2
    const host =
      Platform?.OS === 'android' ? 'http://10.0.2.2:9099' : 'http://127.0.0.1:9099';
    rn.connectAuthEmulator(auth, host);
  }
} catch (e) {
  // Eski firebase sürümünde ya da alt yol çözümlenemiyorsa web yolu ile devam
  auth = getAuth(app);
}

export const db = getFirestore(app);
export { auth };
