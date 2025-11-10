// components/ProgressTimer.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import LottieView from 'lottie-react-native';
import { playBreathe } from '../utils/sound';

let Haptics;
try {
  // Opsiyonel: npx expo install expo-haptics
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Haptics = require('expo-haptics');
} catch {
  Haptics = null;
}

const PHASES = ['prepare', 'inhale', 'hold', 'rest'];

export default function ProgressTimer({
  baseHold = 60,
  autoIncrease = 1.1,
  rounds = 3,
  onComplete,
  onStageChange, // eski isim (geriye uyumluluk)
  t,             // i18n çeviri fn
  onPhaseChange, // yeni isim
  onTick,        // her saniye
}) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [round, setRound] = useState(1);
  const [count, setCount] = useState(0); // kalan sn
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);

  const tickRef = useRef(null);
  const phaseEndAtRef = useRef(0);     // ms cinsinden hedef
  const totalHoldAccRef = useRef(0);   // toplanan hold sn
  const bestHoldRef = useRef(0);       // en iyi hold sn
  const currentHoldDurRef = useRef(0); // o tur planlanan hold
  const lastSecondRef = useRef(null);  // haptics/onTick debouncing

  const holdForRound = (r) =>
    Math.round(Number(baseHold) * Math.pow(Number(autoIncrease), Math.max(0, r - 1)));

  // Faz süreleri (round'a bağlı)
  const baseDurations = useMemo(
    () => ({
      prepare: 5,
      inhale: 4,
      hold: holdForRound(round),
      rest: 20,
    }),
    [round, baseHold, autoIncrease]
  );

  const currentPhase = PHASES[phaseIndex];

  // Faz girişinde yapılacaklar
  const enterPhase = (key) => {
    const sec = key === 'hold' ? holdForRound(round) : baseDurations[key];

    // sayaç ve hedef zaman
    setCount(sec);
    phaseEndAtRef.current = Date.now() + sec * 1000;
    lastSecondRef.current = null; // yeni fazda saniye değişimlerini sıfırla

    // geriye uyum ve yeni callback
    onStageChange?.(key);
    onPhaseChange?.(key, { round, rounds, durations: baseDurations });

    // inhale başında kısa nefes sesi
    if (key === 'inhale') {
      try { playBreathe(); } catch {}
    }
    // hold planını kaydet
    if (key === 'hold') {
      currentHoldDurRef.current = sec;
    }
  };

  // Faz/round değişince faza giriş
  useEffect(() => {
    enterPhase(PHASES[phaseIndex]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseIndex, round]);

  // Drift-düzeltmeli sayaç döngüsü
  useEffect(() => {
    if (finished || paused) return;
    clearInterval(tickRef.current);

    tickRef.current = setInterval(() => {
      const msLeft = phaseEndAtRef.current - Date.now();
      const secLeft = Math.max(0, Math.ceil(msLeft / 1000));

      // Saniye değişimi yakala (debounce)
      if (lastSecondRef.current !== secLeft) {
        lastSecondRef.current = secLeft;
        setCount(secLeft);

        // dışarı haber ver (her saniye)
        onTick?.(secLeft, currentPhase, { round, rounds });

        // son 3,2,1 için tek sefer haptic
        if (secLeft > 0 && secLeft <= 3 && Haptics?.impactAsync) {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      }

      if (secLeft <= 0) {
        clearInterval(tickRef.current);

        // Faz bittiğinde hold’u toplama
        if (currentPhase === 'hold') {
          totalHoldAccRef.current += currentHoldDurRef.current;
          bestHoldRef.current = Math.max(bestHoldRef.current, currentHoldDurRef.current);
        }

        const next = phaseIndex + 1;
        if (next < PHASES.length) {
          setPhaseIndex(next);
        } else {
          // Round bitti
          if (round >= rounds) {
            doFinish(false);
          } else {
            setRound((r) => r + 1);
            setPhaseIndex(0);
          }
        }
      }
    }, 250);

    return () => clearInterval(tickRef.current);
  }, [finished, paused, phaseIndex, round, currentPhase, onTick, rounds]);

  // Erken bitir / kısmi sonuç
  const doFinish = (userStopped = true) => {
    // Hold içindeysek kısmi süreyi ekle
    if (currentPhase === 'hold') {
      const planned = currentHoldDurRef.current || 0;
      const elapsed = Math.max(0, planned - count); // planlanan - kalan
      if (elapsed > 0) {
        totalHoldAccRef.current += elapsed;
        bestHoldRef.current = Math.max(bestHoldRef.current, elapsed);
      }
    }

    setFinished(true);
    clearInterval(tickRef.current);

    const payload = {
      totalHoldSec: Math.max(0, Math.round(totalHoldAccRef.current)),
      bestHoldSec: Math.max(0, Math.round(bestHoldRef.current)),
      rounds: userStopped ? round : rounds,
      baseHold,
      autoIncrease,
    };
    onComplete?.(payload);
  };

  const onPauseToggle = () => setPaused((p) => !p);
  const onStop = () => doFinish(true);

  return (
    <View style={styles.wrap}>
      {/* Lottie */}
      {!finished ? (
        <LottieView
          autoPlay
          loop
          style={{ width: 160, height: 160 }}
          source={require('../assets/animations/breath.json')}
        />
      ) : (
        <LottieView
          autoPlay
          loop={false}
          style={{ width: 200, height: 200 }}
          source={require('../assets/animations/success.json')}
        />
      )}

      {/* Başlıklar */}
      <Text style={styles.round}>
        {t ? `${t('training')} • ` : 'Training • '}
        {t ? t(`steps.${currentPhase}`) : currentPhase}
      </Text>
      <Text style={styles.roundSmall}>
        {t ? t('round_x_of_y', { x: round, y: rounds }) : `Round ${round}/${rounds}`}
      </Text>

      {/* Sayaç */}
      <Text style={styles.counter}>{count}s</Text>

      {/* Butonlar */}
      {!finished && (
        <View style={styles.row}>
          <Pressable style={[styles.btn, paused && styles.btnActive]} onPress={onPauseToggle}>
            <Text style={styles.btnText}>
              {paused ? (t?.('resume') || 'Resume') : (t?.('pause') || 'Pause')}
            </Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={onStop}>
            <Text style={styles.btnText}>{t?.('stop') || 'Stop'}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 12 },
  round: { color: 'white', marginTop: 8, fontWeight: '800' },
  roundSmall: { color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  counter: { color: 'white', fontSize: 42, marginTop: 8, fontWeight: '800', letterSpacing: 0.5 },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
  },
  btnActive: { backgroundColor: 'rgba(255,255,255,0.32)' },
  btnText: { color: '#fff', fontWeight: '700' },
});
