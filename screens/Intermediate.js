// screens/Intermediate.js
import React, { useMemo, useState, useEffect } from 'react';
import { View, StyleSheet, Text, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useFocusEffect } from '@react-navigation/native';
import GradientBackground from '../components/GradientBackground';
import ProgressTimer from '../components/ProgressTimer';
import { useUser } from '../context/UserContext';
import { useVoiceCoach } from '../hooks/useVoiceCoach';
import { ms, s } from '../utils/responsive';

export default function Intermediate({ route }) {
  const { t, i18n } = useTranslation();
  const { saveSession } = useUser();

  // Varsayılanları route ile override edebilirsin
  const baseHold = route?.params?.baseHold ?? 75;
  const autoIncrease = route?.params?.autoIncrease ?? 1.1;
  const rounds = route?.params?.rounds ?? 3;

  // Sesli koç & ambiyans
  const [voiceOn, setVoiceOn] = useState(true);
  const [ambienceOn, setAmbienceOn] = useState(false);

  // Eğer yerel dosya eklediysen burayı require ile doldur:
  // const ambienceUri = require('../assets/audio/sea_ambience.mp3');
  const ambienceUri = null;

  const coach = useVoiceCoach({
    enabled: voiceOn,
    ambienceEnabled: ambienceOn,
    lang: i18n.language === 'tr' ? 'tr-TR' : 'en-US',
    volume: 1.0,
    ambienceUri,
  });

  // Ekran odak/blur kontrolü: sadece bu ekranda çalsın
  useFocusEffect(
    React.useCallback(() => {
      coach.setScreenActive(true);
      return () => coach.setScreenActive(false);
    }, [coach])
  );

  // Faz başlıkları (i18n)
  const stageLabels = useMemo(
    () => ({
      prepare: t('steps.prepare'),
      inhale: t('steps.inhale'),
      hold: t('steps.hold'),
      rest: t('steps.rest'),
    }),
    [t]
  );

  // Faz ipuçları (i18n -> steps_help.*)
  const helpMap = useMemo(
    () => ({
      prepare: t('steps_help.prepare'),
      inhale: t('steps_help.inhale'),
      hold: t('steps_help.hold'),
      rest: t('steps_help.rest'),
    }),
    [t]
  );

  // Ekranda gösterilecek ipucu
  const [hint, setHint] = useState(helpMap.prepare);
  useEffect(() => {
    setHint(helpMap.prepare);
  }, [helpMap]);

  const handlePhaseChange = (phaseKey) => {
    setHint(helpMap[phaseKey]);
    coach.speakStage(`${stageLabels[phaseKey]}. ${helpMap[phaseKey]}`);
  };

  const handleComplete = (payload) => {
    saveSession?.(payload);
  };

  return (
    <GradientBackground>
      <View style={S.container}>
        {/* Header */}
        <Text style={S.title}>{t('intermediate')}</Text>
        <View style={S.chips}>
          <Chip text={`Base ${baseHold}s`} />
          <Chip text={`+${Math.round((autoIncrease - 1) * 100)}% / round`} />
        </View>

        {/* Toggles */}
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
            onValueChange={async (v) => {
              setAmbienceOn(v);
              await coach.setAmbienceEnabled?.(v); // anında başlat/durdur
            }}
          />
        </View>

        {/* Faz ipucu metni */}
        <Text style={S.helper}>{hint}</Text>

        {/* Timer */}
        <View style={{ height: s(10) }} />
        <ProgressTimer
          baseHold={baseHold}
          autoIncrease={autoIncrease}
          rounds={rounds}
          t={t}
          onPhaseChange={handlePhaseChange}   // yeni API
          onComplete={handleComplete}
        />
      </View>
    </GradientBackground>
  );
}

function Chip({ text }) {
  return (
    <View style={S.chip}>
      <Text style={S.chipTxt}>{text}</Text>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flex: 1, padding: s(20), paddingTop: s(40) },
  title: { color: 'white', fontSize: ms(20), fontWeight: '900', marginBottom: s(8), letterSpacing: 0.3 },
  chips: { flexDirection: 'row', gap: s(8), marginBottom: s(8) },
  chip: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    paddingHorizontal: s(10),
    paddingVertical: s(6),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },
  chipTxt: { color: 'rgba(255,255,255,0.95)', fontSize: ms(12), fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: s(8) },
  rowLabel: { color: 'white', fontSize: ms(13), fontWeight: '700' },

  helper: {
    color: 'rgba(255,255,255,0.95)',
    marginTop: s(6),
    fontSize: ms(13),
    lineHeight: ms(18),
  },
});
