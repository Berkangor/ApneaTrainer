// utils/sound.js
import { Audio } from 'expo-av';

// Opsiyonel TTS (yüklü değilse sessizce geçer)
let Speech = null;
try {
  // npx expo install expo-speech
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Speech = require('expo-speech');
} catch {}

let initialized = false;
let ocean = null;
let breathe = null;
let oceanLoaded = false;
let breatheLoaded = false;
let oceanPlaying = false;
let duckTimer = null;

const VOL = {
  ocean: 0.25,     // ambience varsayılan
  cue: 0.9,        // tek seferlik komut sesi
  oceanDuck: 0.12, // ducking sırasında ambience
};

/* --------------------------- Audio Mode & helpers --------------------------- */
export async function initAudio() {
  if (initialized) return;
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: false,
      playsInSilentModeIOS: true, // iOS sessiz anahtarda çalsın
      shouldDuckAndroid: true,    // Android'de başka seslerde kıs
      interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX,
      interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
      playThroughEarpieceAndroid: false,
    });
  } catch {}
  initialized = true;
}

async function ensureLoaded() {
  if (!ocean) ocean = new Audio.Sound();
  if (!breathe) breathe = new Audio.Sound();

  if (!oceanLoaded) {
    try {
      await ocean.loadAsync(require('../assets/sounds/ocean.mp3'), { shouldPlay: false });
      await ocean.setIsLoopingAsync(true);
      await ocean.setVolumeAsync(0);
      oceanLoaded = true;
    } catch (e) {
      // placeholder/eksik dosyada sessizce geç
      console.log('Ocean load error:', e?.message);
    }
  }
  if (!breatheLoaded) {
    try {
      await breathe.loadAsync(require('../assets/sounds/breathe.mp3'), { shouldPlay: false });
      await breathe.setVolumeAsync(VOL.cue);
      breatheLoaded = true;
    } catch (e) {
      console.log('Breathe load error:', e?.message);
    }
  }
}

function clamp(v, min = 0, max = 1) { return Math.max(min, Math.min(max, v)); }

async function fadeVolume(sound, from, to, ms = 600) {
  if (!sound) return;
  const duration = Math.max(0, ms | 0);
  if (duration === 0) { try { await sound.setVolumeAsync(clamp(to)); } catch {} return; }
  const steps = Math.max(1, Math.round(duration / 40)); // ~25fps
  const delta = (to - from) / steps;
  let current = from;
  try { await sound.setVolumeAsync(clamp(current)); } catch {}
  await new Promise((res) => {
    let i = 0;
    const id = setInterval(async () => {
      i += 1;
      current += delta;
      try { await sound.setVolumeAsync(clamp(current)); } catch {}
      if (i >= steps) { clearInterval(id); res(); }
    }, 40);
  });
}

/* --------------------------------- Ambience -------------------------------- */
export async function startAmbience({ fadeMs = 1000, volume = VOL.ocean } = {}) {
  await initAudio();
  await ensureLoaded();
  if (!oceanLoaded) return;

  try {
    const status = await ocean.getStatusAsync();
    if (!status.isLoaded) return;
    if (!status.isPlaying) {
      await ocean.playFromPositionAsync(0);
    }
    oceanPlaying = true;
    await fadeVolume(ocean, status.volume ?? 0, clamp(volume), fadeMs);
  } catch {}
}

export async function stopAmbience({ fadeMs = 600 } = {}) {
  if (!oceanLoaded) return;
  try {
    const status = await ocean.getStatusAsync();
    await fadeVolume(ocean, status.volume ?? VOL.ocean, 0, fadeMs);
    await ocean.pauseAsync();
    oceanPlaying = false;
  } catch {}
}

export async function setAmbienceVolume(volume = VOL.ocean) {
  if (!oceanLoaded) return;
  try { await ocean.setVolumeAsync(clamp(volume)); } catch {}
}

/* --------------------------------- Cues/FX --------------------------------- */
/** Komut/bip sesi. Oynatırken ambience’ı kısa süre “duck” eder. */
export async function playCue({ duckMs = 600, volume = VOL.cue } = {}) {
  await initAudio();
  await ensureLoaded();
  if (!breatheLoaded) return;

  // Duck ambience
  if (oceanLoaded && oceanPlaying) {
    if (duckTimer) clearTimeout(duckTimer);
    try { await ocean.setVolumeAsync(VOL.oceanDuck); } catch {}
    duckTimer = setTimeout(async () => {
      try { await ocean.setVolumeAsync(VOL.ocean); } catch {}
    }, Math.max(duckMs, 300));
  }

  try {
    await breathe.setVolumeAsync(clamp(volume));
    await breathe.replayAsync();
  } catch {}
}

/* ------------------------------- TTS (opsiyonel) --------------------------- */
/** TTS destekli komut (expo-speech varsa). Ducking ile birlikte. */
export async function speak(text, { lang = 'tr', rate = 1.0, pitch = 1.0, duck = true } = {}) {
  await initAudio();
  if (!Speech?.Speech?.speak && !Speech?.speak) return; // modül yoksa sessiz geç
  if (duck && oceanLoaded && oceanPlaying) {
    if (duckTimer) clearTimeout(duckTimer);
    try { await ocean.setVolumeAsync(VOL.oceanDuck); } catch {}
    duckTimer = setTimeout(async () => {
      try { await ocean.setVolumeAsync(VOL.ocean); } catch {}
    }, 1200);
  }
  try {
    const fn = Speech.speak || Speech.Speech.speak;
    fn(String(text), { language: lang, rate, pitch });
  } catch {}
}

/* ---------------------------------- Cleanup -------------------------------- */
export async function unloadAll() {
  try {
    if (oceanLoaded) { await ocean.stopAsync(); await ocean.unloadAsync(); }
  } catch {}
  try {
    if (breatheLoaded) { await breathe.stopAsync(); await breathe.unloadAsync(); }
  } catch {}
  ocean = null; breathe = null;
  oceanLoaded = false; breatheLoaded = false; oceanPlaying = false;
  if (duckTimer) clearTimeout(duckTimer);
}
