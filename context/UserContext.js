// context/UserContext.js
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { db } from '../utils/firebase';
import { useAuth } from './AuthContext';
import {
  collection, addDoc, query, orderBy, onSnapshot, doc, setDoc, getDoc,
  serverTimestamp, limit, deleteDoc
} from 'firebase/firestore';

const UserContext = createContext({});
const DEFAULT_PROFILE = { displayName: '' };

export function UserProvider({ children }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loading, setLoading] = useState({ sessions: false, profile: false });
  const [error, setError] = useState(null);

  // --- Oturumlar (real-time)
  useEffect(() => {
    // kullanıcı yoksa state'i temizle
    if (!user) {
      setSessions([]);
      setProfile(DEFAULT_PROFILE);
      return;
    }

    setLoading((l) => ({ ...l, sessions: true }));
    const ref = collection(db, 'users', user.uid, 'sessions');
    const q = query(ref, orderBy('createdAt', 'desc'), limit(200)); // gerekirse artır
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push(deserializeSession(d.id, d.data())));
        setSessions(list);
        setLoading((l) => ({ ...l, sessions: false }));
      },
      (e) => {
        setError(e);
        setLoading((l) => ({ ...l, sessions: false }));
      }
    );
    return () => unsub();
  }, [user?.uid]);

  // --- Profil (one-shot)
  useEffect(() => {
    if (!user) return;
    setLoading((l) => ({ ...l, profile: true }));
    (async () => {
      try {
        const pRef = doc(db, 'users', user.uid);
        const pSnap = await getDoc(pRef);
        setProfile(pSnap.exists() ? { ...DEFAULT_PROFILE, ...pSnap.data() } : DEFAULT_PROFILE);
      } catch (e) {
        setError(e);
      } finally {
        setLoading((l) => ({ ...l, profile: false }));
      }
    })();
  }, [user?.uid]);

  // --- Kayıt
  const saveSession = async (payload = {}) => {
    if (!user) return;
    const ref = collection(db, 'users', user.uid, 'sessions');
    const safe = sanitizeSessionPayload(payload);
    // serverTimestamp ile tutarlı sıralama
    await addDoc(ref, { ...safe, createdAt: serverTimestamp() });
  };

  // --- Sil (opsiyonel)
  const deleteSession = async (id) => {
    if (!user || !id) return;
    await deleteDoc(doc(db, 'users', user.uid, 'sessions', id));
  };

  // --- Profil güncelle
  const updateProfile = async (newProfile) => {
    if (!user) return;
    const pRef = doc(db, 'users', user.uid);
    await setDoc(pRef, newProfile, { merge: true });
    setProfile((prev) => ({ ...prev, ...newProfile }));
  };

  // --- Hızlı istatistik
  const stats = useMemo(() => {
    if (!sessions.length) return { bestHoldSec: 0, avgHoldSec: 0, sessionsLast7: 0 };
    const holds = sessions.map((s) => Number(s.totalHoldSec) || 0);
    const bestHoldSec = Math.max(...holds);
    const avgHoldSec = Math.round(holds.reduce((a, b) => a + b, 0) / holds.length);

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const sessionsLast7 = sessions.filter((s) => {
      const ts = s.createdAt ?? 0; // ms
      return ts >= weekAgo;
    }).length;

    return { bestHoldSec, avgHoldSec, sessionsLast7 };
  }, [sessions]);

  const value = {
    sessions,
    saveSession,
    deleteSession,       // ihtiyacın yoksa export etme
    profile,
    updateProfile,
    stats,
    loading,
    error,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  return useContext(UserContext);
}

/* -------------------------- yardımcılar -------------------------- */
function deserializeSession(id, data) {
  // createdAt: Firestore Timestamp | number | undefined
  const createdAt =
    data?.createdAt?.toMillis?.() ??
    (typeof data?.createdAt === 'number' ? data.createdAt : null);

  return {
    id,
    ...data,
    createdAt,                // ms (UI/istatistikte kolay kullanım)
    createdAtIso: createdAt ? new Date(createdAt).toISOString() : null,
  };
}

function sanitizeSessionPayload(p) {
  // ProgressTimer’dan beklenen alanları beyaz listele
  const allowed = [
    'totalHoldSec', 'bestHoldSec', 'rounds', 'baseHold', 'autoIncrease',
    'plan', 'notes'
  ];
  const out = {};
  for (const k of allowed) if (p[k] != null) out[k] = p[k];

  // sayısal alanları normalize et
  if (out.totalHoldSec != null) out.totalHoldSec = Number(out.totalHoldSec) || 0;
  if (out.bestHoldSec != null) out.bestHoldSec = Number(out.bestHoldSec) || 0;
  if (out.rounds != null) out.rounds = Number(out.rounds) || 0;
  if (out.baseHold != null) out.baseHold = Number(out.baseHold) || 0;
  if (out.autoIncrease != null) out.autoIncrease = Number(out.autoIncrease) || 1;

  return out;
}
