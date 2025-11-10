// utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

/** Namespace tüm app anahtarlarını grupla */
const PREFIX = 'apneatrainer:';
/** Versiyonlanmış/isimlendirilmiş anahtarlar */
const KEYS = {
  onboarding: `${PREFIX}onboarding_done:v1`,
  lang:       `${PREFIX}lang`,
  theme:      `${PREFIX}theme`,
  cache:      (k) => `${PREFIX}cache:${k}`,
  daily:      (k, d) => `${PREFIX}daily:${k}:${d}`, // d => YYYY-MM-DD
};
const LEGACY = {
  onboarding: 'onboarding_done',
};
const MIGRATION_FLAG = `${PREFIX}migrated:v1`;

/* ------------------------------ low-level ------------------------------ */
const setItem = async (k, v) => { try { await AsyncStorage.setItem(k, v); } catch {} };
const getItem = async (k) => { try { return await AsyncStorage.getItem(k); } catch { return null; } };
const removeItem = async (k) => { try { await AsyncStorage.removeItem(k); } catch {} };
const toDateKey = (d = new Date()) => d.toISOString().slice(0, 10);

/* ------------------------------- onboarding ------------------------------- */
export async function setOnboardingDone() { await setItem(KEYS.onboarding, '1'); }
export async function clearOnboarding()   { await removeItem(KEYS.onboarding); }
export async function isOnboardingDone()  { return (await getItem(KEYS.onboarding)) === '1'; }

/** Eski anahtardan yeni anahtara tek seferlik taşır. App boot’ta çağır. */
export async function migrateStorageOnce() {
  try {
    const done = await getItem(MIGRATION_FLAG);
    if (done === '1') return;
    const legacy = await getItem(LEGACY.onboarding);
    if (legacy === '1') {
      await setItem(KEYS.onboarding, '1');
      await removeItem(LEGACY.onboarding);
    }
    await setItem(MIGRATION_FLAG, '1');
  } catch {}
}

/* ------------------------------- settings ------------------------------- */
export async function setLanguage(lang)  { await setItem(KEYS.lang, String(lang)); }
export async function getLanguage()      { return (await getItem(KEYS.lang)) || null; }

export async function setTheme(theme)    { await setItem(KEYS.theme, String(theme)); }
export async function getTheme()         { return (await getItem(KEYS.theme)) || null; }

/* ------------------------------- JSON/TTL ------------------------------- */
export async function setJSON(key, obj)  { await setItem(KEYS.cache(key), JSON.stringify(obj)); }
export async function getJSON(key, fallback = null) {
  const raw = await getItem(KEYS.cache(key));
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}
export async function remove(key)        { await removeItem(KEYS.cache(key)); }

/** Süreli saklama: ttlMs dolunca otomatik düşer (okununca silinir) */
export async function setWithExpiry(key, value, ttlMs) {
  const payload = { value, __exp: Date.now() + Math.max(0, ttlMs | 0) };
  await setItem(KEYS.cache(key), JSON.stringify(payload));
}
export async function getWithExpiry(key, fallback = null) {
  const raw = await getItem(KEYS.cache(key));
  if (!raw) return fallback;
  try {
    const { value, __exp } = JSON.parse(raw);
    if (typeof __exp === 'number' && Date.now() > __exp) {
      await removeItem(KEYS.cache(key));
      return fallback;
    }
    return value ?? fallback;
  } catch { return fallback; }
}

/* ------------------------------ günlük cache ----------------------------- */
/** Günlük cache: key + YYYY-MM-DD ile sakla/göster (MotivationalQuote için ideal) */
export async function setDailyCache(key, value, date = new Date()) {
  const dk = toDateKey(date);
  await setItem(KEYS.daily(key, dk), JSON.stringify(value));
}
export async function getDailyCache(key, date = new Date(), fallback = null) {
  const dk = toDateKey(date);
  const raw = await getItem(KEYS.daily(key, dk));
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

/* ------------------------------ toplu temizlik --------------------------- */
/** Uygulamanın tüm yerel verilerini temizle (logout vs.) */
export async function clearAll(prefix = PREFIX) {
  try {
    const all = await AsyncStorage.getAllKeys();
    const ours = all.filter((k) => k.startsWith(prefix));
    if (ours.length) await AsyncStorage.multiRemove(ours);
  } catch {}
}
