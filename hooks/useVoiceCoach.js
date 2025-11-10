// hooks/useVoiceCoach.js
import { useCallback, useEffect, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

/**
 * Basit sesli koç + opsiyonel ambiyans player
 * Kullanım: const coach = useVoiceCoach({ enabled, ambienceEnabled, lang, volume, ambienceUri })
 * coach.speakStage("Hazırlan")
 */
export function useVoiceCoach({
  enabled = true,
  ambienceEnabled = false,
  lang = 'en-US',
  volume = 1.0,
  ambienceUri = null,
}) {
  // flags referansları (setState re-render beklemeden okunabilsin diye)
  const enabledRef = useRef(enabled);
  const ambienceFlagRef = useRef(ambienceEnabled);

  // ambience sound instance
  const [ambienceSound, setAmbienceSound] = useState(null);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  // Ambiyans aç/kapat
  useEffect(() => {
    ambienceFlagRef.current = ambienceEnabled;
    if (ambienceEnabled) {
      startAmbience();
    } else {
      stopAmbience();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ambienceEnabled, ambienceUri, volume]);

  const startAmbience = useCallback(async () => {
    if (!ambienceUri) return;
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        allowsRecordingIOS: false,
        staysActiveInBackground: false,
        interruptionModeIOS: Audio.INTERRUPTION_MODE_IOS_DUCK_OTHERS,
        shouldDuckAndroid: true,
      });
      const s = new Audio.Sound();
      await s.loadAsync({ uri: ambienceUri }, { volume, isLooping: true }, true);
      await s.playAsync();
      setAmbienceSound(s);
    } catch (e) {
      // sessiz hata
      // console.log('Ambience error', e?.message);
    }
  }, [ambienceUri, volume]);

  const stopAmbience = useCallback(async () => {
    try {
      await ambienceSound?.stopAsync();
      await ambienceSound?.unloadAsync();
    } catch {}
    setAmbienceSound(null);
  }, [ambienceSound]);

  // Unmount
  useEffect(() => {
    return () => {
      stopAmbience();
      Speech.stop();
    };
  }, [stopAmbience]);

  // Sahne anonsu
  const speakStage = useCallback(
    (text) => {
      try {
        if (!enabledRef.current || !text) return;
        // aynı anda iki konuşma olmasın:
        Speech.stop();
        Speech.speak(text, {
          language: lang,
          pitch: 1.0,
          rate: 1.0,
          volume,
        });
      } catch {}
    },
    [lang, volume]
  );

  return {
    speakStage,
    setEnabled: (v) => (enabledRef.current = !!v),
    setAmbienceEnabled: (v) => (ambienceFlagRef.current = !!v),
  };
}
