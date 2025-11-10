// screens/CustomPlan.js
import React, { useEffect, useMemo, useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Switch, Pressable, Alert,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import ProgressTimer from '../components/ProgressTimer';
import { useTranslation } from 'react-i18next';
import { useUser } from '../context/UserContext';
import { useVoiceCoach } from '../hooks/useVoiceCoach';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ms, s } from '../utils/responsive';

const STORE_KEY = 'CUSTOM_PLAN_LAST_V1';

export default function CustomPlan() {
  const { t, i18n } = useTranslation();
  const { saveSession } = useUser();

  const [hold, setHold] = useState('60');     // sn
  const [pct, setPct] = useState('10');       // her tur % artış
  const [voiceOn, setVoiceOn] = useState(true);
  const [ambienceOn, setAmbienceOn] = useState(false);
  const [start, setStart] = useState(false);
  const [err, setErr] = useState('');

  // Son kullanılan ayarları yükle
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORE_KEY);
        if (raw) {
          const v = JSON.parse(raw);
          if (v.hold != null) setHold(String(v.hold));
          if (v.pct != null) setPct(String(v.pct));
          if (typeof v.voiceOn === 'boolean') setVoiceOn(v.voiceOn);
          if (typeof v.ambienceOn === 'boolean') setAmbienceOn(v.ambienceOn);
        }
      } catch {}
    })();
  }, []);

  // Değişince kaydet
  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(
          STORE_KEY,
          JSON.stringify({
            hold: Number(hold) || 60,
            pct: Number(pct) || 0,
            voiceOn,
            ambienceOn,
          })
        );
      } catch {}
    })();
  }, [hold, pct, voiceOn, ambienceOn]);

  // % değerinden ProgressTimer için çarpan üret (−50..+50 sınırla)
  const autoIncrease = useMemo(() => {
    const p = Number(pct);
    if (!Number.isFinite(p)) return 1.0;
    const clamped = Math.max(-50, Math.min(50, p));
    return 1 + clamped / 100;
  }, [pct]);

  // Voice coach
  const coach = useVoiceCoach({
    enabled: voiceOn,
    ambienceEnabled: ambienceOn,
    lang: i18n.language === 'tr' ? 'tr-TR' : 'en-US',
    volume: 1.0,
    ambienceUri: null, // istersen assets'e ekleriz
  });

  const stageLabels = useMemo(
    () => ({
      prepare: t('steps.prepare'),
      inhale: t('steps.inhale'),
      hold: t('steps.hold'),
      rest: t('steps.rest'),
    }),
    [t]
  );

  const onStageChange = (key) => {
    coach.speakStage(stageLabels[key]);
  };

  const onStart = () => {
    const h = Number(hold);
    if (!Number.isFinite(h)) {
      setErr(t('invalid_number') || 'Geçersiz sayı');
      return;
    }
    if (h < 15 || h > 600) {
      setErr(t('range_hint', { min: 15, max: 600 }) || '15–600 sn arası olmalı');
      return;
    }
    setErr('');
    setStart(true);
  };

  const onComplete = async (payload) => {
    try {
      await saveSession?.(payload);
      Alert.alert(t('custom_plan'), t('session_saved') || 'Saved.');
    } catch {}
    setStart(false);
  };

  const setQuick = (v) => setHold(String(v));

  return (
    <GradientBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={S.container} keyboardShouldPersistTaps="handled">
          {!start ? (
            <>
              <Text style={S.title}>{t('custom_plan')}</Text>

              {/* HOLD */}
              <Text style={S.label}>{t('hold_seconds') || 'Hold (sec)'}</Text>
              <TextInput
                style={[S.input, err && S.inputErr]}
                keyboardType="numeric"
                value={hold}
                onChangeText={setHold}
                placeholder="60"
                placeholderTextColor="rgba(255,255,255,0.5)"
              />
              {err ? <Text style={S.err}>{err}</Text> : null}

              {/* % INCREASE */}
              <Text style={[S.label, { marginTop: s(8) }]}>
                {t('auto_increase') || 'Auto increase per round (%)'}
              </Text>
              <TextInput
                style={S.input}
                keyboardType="numeric"
                value={pct}
                onChangeText={setPct}
                placeholder="10"
                placeholderTextColor="rgba(255,255,255,0.5)"
              />

              {/* QUICK PICKS */}
              <Text style={[S.label, { marginTop: s(10) }]}>
                {t('quick_picks') || 'Quick picks'}
              </Text>
              <View style={S.chips}>
                {[45, 60, 75, 90, 120].map((v) => (
                  <Pressable key={v} onPress={() => setQuick(v)} style={S.chip}>
                    <Text style={S.chipTxt}>{v}s</Text>
                  </Pressable>
                ))}
              </View>

              {/* TOGGLES */}
              <View style={S.row}>
                <Text style={S.rowLabel}>{t('voice_coach') || 'Voice Coach'}</Text>
                <Switch
                  value={voiceOn}
                  onValueChange={(v) => {
                    setVoiceOn(v);
                    coach.setEnabled?.(v);
                  }}
                />
              </View>
              <View style={S.row}>
                <Text style={S.rowLabel}>{t('ambience') || 'Ambience'}</Text>
                <Switch
                  value={ambienceOn}
                  onValueChange={(v) => {
                    setAmbienceOn(v);
                    coach.setAmbienceEnabled?.(v);
                  }}
                />
              </View>

              <View style={{ height: s(10) }} />
              <PrimaryButton title={t('start') || 'Start'} onPress={onStart} />
            </>
          ) : (
            <ProgressTimer
              baseHold={parseInt(hold) || 60}
              autoIncrease={autoIncrease}
              t={t}
              onStageChange={onStageChange}
              onComplete={onComplete}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const S = StyleSheet.create({
  container: { flexGrow: 1, padding: s(20), paddingTop: s(40) },
  title: { color: 'white', fontWeight: '900', fontSize: ms(18), marginBottom: s(12), letterSpacing: 0.3 },
  label: { color: 'rgba(255,255,255,0.92)', marginBottom: s(6), fontSize: ms(13), fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 12,
    paddingHorizontal: s(12),
    paddingVertical: s(10),
    color: 'white',
    backgroundColor: 'rgba(255,255,255,0.08)',
    fontSize: ms(14),
  },
  inputErr: { borderColor: '#ff9b9b' },
  err: { color: '#ffb3b3', fontSize: ms(11), marginTop: s(4) },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: s(8), marginBottom: s(8) },
  chip: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    paddingHorizontal: s(10),
    paddingVertical: s(6),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  chipTxt: { color: 'rgba(255,255,255,0.95)', fontWeight: '700', fontSize: ms(12) },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: s(8) },
  rowLabel: { color: 'white', fontSize: ms(13), fontWeight: '700' },
});
