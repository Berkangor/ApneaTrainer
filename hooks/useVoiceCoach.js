// hooks/useVoiceCoach.js
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

/**
 * Kullanım:
 * const coach = useVoiceCoach({
 *   enabled: true,                 // TTS açık/kapalı
 *   ambienceEnabled: false,        // Ambience açık/kapalı
 *   lang: 'tr-TR' | 'en-US',
 *   volume: 1.0,                   // 0..1
 *   ambienceUri: require('...mp3') // number | string | null
 * })
 *
 * coach.speakStage('Hazırlan...');
 * coach.setEnabled(true/false)
 * coach.setAmbienceEnabled(true/false)
 * coach.setScreenActive(true/false) // ekran focus/blur
 */
export function useVoiceCoach({
  enabled = true,
  ambienceEnabled = false,
  lang = 'tr-TR',
  volume = 1.0,
  ambienceUri = null,
} = {}) {
  // ==== TTS (konuşma) ====
  const enabledRef = useRef(enabled);
  const langRef = useRef(lang);

  useEffect(() => { enabledRef.current = enabled; }, [enabled]);
  useEffect(() => { langRef.current = lang; }, [lang]);

  const speakStage = useCallback((text) => {
    if (!enabledRef.current || !text) return;
    try {
      Speech.stop();
      Speech.speak(String(text), {
        language: langRef.current,
        rate: 1.0,
        pitch: 1.0,
      });
    } catch {}
  }, []);

  const setEnabled = useCallback((v) => { enabledRef.current = !!v; }, []);

  // ==== Ambience (loop mp3) ====
  const screenActiveRef = useRef(false);
  const ambienceWantedRef = useRef(!!ambienceEnabled);
  const soundRef = useRef(null); // Audio.Sound
  const startingRef = useRef(false);

  const canPlayAmbience = useCallback(() => {
    return !!ambienceUri && ambienceWantedRef.current && screenActiveRef.current;
  }, [ambienceUri]);

  const unloadAmbience = useCallback(async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync().catch(() => {});
        await soundRef.current.unloadAsync().catch(() => {});
      }
    } catch {}
    soundRef.current = null;
  }, []);

  const ensureAudioMode = useCallback(async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        interruptionModeAndroid: Audio.INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
        interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DO_NOT_MIX,
        allowsRecordingIOS: false,
      });
    } catch {}
  }, []);

  const startAmbience = useCallback(async () => {
    if (!canPlayAmbience()) return;
    if (startingRef.current) return;
    startingRef.current = true;

    try {
      await ensureAudioMode();

      // Zaten yüklüyse direkt play
      if (soundRef.current) {
        await soundRef.current.setIsLoopingAsync(true).catch(() => {});
        await soundRef.current.setVolumeAsync(volume).catch(() => {});
        await soundRef.current.playAsync().catch(() => {});
      } else {
        // Yükle + başlat
        const { sound } = await Audio.Sound.createAsync(
          ambienceUri,
          { isLooping: true, volume },
          // optional status update:
          () => {}
        );
        soundRef.current = sound;
        await sound.playAsync().catch(() => {});
      }
    } finally {
      startingRef.current = false;
    }
  }, [canPlayAmbience, ensureAudioMode, volume]);

  const stopAmbience = useCallback(async () => {
    // tam kapanış: stop + unload
    await unloadAmbience();
  }, [unloadAmbience]);

  const setAmbienceEnabled = useCallback(async (v) => {
    ambienceWantedRef.current = !!v;
    if (canPlayAmbience()) {
      await startAmbience();
    } else {
      await stopAmbience();
    }
  }, [canPlayAmbience, startAmbience, stopAmbience]);

  const setScreenActive = useCallback(async (active) => {
    screenActiveRef.current = !!active;
    if (canPlayAmbience()) {
      await startAmbience();
    } else {
      await stopAmbience();
    }
  }, [canPlayAmbience, startAmbience, stopAmbience]);

  // ilk mountta mevcut state’e göre senkronize et
  useEffect(() => {
    (async () => {
      if (canPlayAmbience()) await startAmbience();
      else await stopAmbience();
    })();
    return () => { stopAmbience(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambienceUri]);

  // dışarı API
  return useMemo(() => ({
    speakStage,
    setEnabled,
    setAmbienceEnabled,
    setScreenActive,
  }), [speakStage, setEnabled, setAmbienceEnabled, setScreenActive]);
}
