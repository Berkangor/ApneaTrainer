// screens/AICoach.js
import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  Pressable,
  Modal,
  Alert,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import InfoCard from '../components/InfoCard';
import ChartCard from '../components/ChartCard';
import { useTranslation } from 'react-i18next';
import { useUser } from '../context/UserContext';
import * as Notifications from 'expo-notifications';
import { ms, s } from '../utils/responsive';

/* -------------------------- Basit Nefes Pacer'ı -------------------------- */
function BreathPacer({ visible, onClose, type = '426' /* '426' | 'box' */ }) {
  // type=426 => Inhale 4 • Hold 2 • Exhale 6  (toplam 12 sn; 10 döngü ≈ 2 dk)
  // type=box => Inhale 4 • Hold 4 • Exhale 4 • Hold 4 (toplam 16 sn; ~2 dk için 8 döngü)
  const plan =
    type === 'box'
      ? [
          { k: 'İçeri Al', d: 4 },
          { k: 'Tut', d: 4 },
          { k: 'Ver', d: 4 },
          { k: 'Tut', d: 4 },
        ]
      : [
          { k: 'İçeri Al', d: 4 },
          { k: 'Tut', d: 2 },
          { k: 'Ver', d: 6 },
        ];

  const totalCycles = type === 'box' ? 8 : 10; // ≈2 dk
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [count, setCount] = useState(plan[0].d);
  const [cycle, setCycle] = useState(1);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    // başlangıç state
    setPhaseIndex(0);
    setCount(plan[0].d);
    setCycle(1);

    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCount((c) => c - 1);
    }, 1000);

    return () => clearInterval(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, type]);

  useEffect(() => {
    if (!visible) return;
    if (count <= 0) {
      const next = phaseIndex + 1;
      if (next < plan.length) {
        setPhaseIndex(next);
        setCount(plan[next].d);
      } else {
        // döngü tamam
        if (cycle >= totalCycles) {
          onClose?.();
        } else {
          setCycle((c) => c + 1);
          setPhaseIndex(0);
          setCount(plan[0].d);
        }
      }
    }
  }, [count, phaseIndex, cycle, visible]);

  if (!visible) return null;

  const phase = plan[phaseIndex];

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={P.backdrop}>
        <View style={P.card}>
          <Text style={P.title}>
            {type === 'box' ? 'Box Breathing 4-4-4-4' : '4-2-6 Sakin Nefes'}
          </Text>
          <Text style={P.phase}>{phase.k}</Text>
          <Text style={P.counter}>{count}s</Text>
          <Text style={P.sub}>
            {cycle}/{totalCycles}
          </Text>
          <Pressable onPress={onClose} style={P.btn}>
            <Text style={P.btnTxt}>Bitir</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

/* -------------------------------- Ana Ekran -------------------------------- */
export default function AICoach({ navigation }) {
  const { t, i18n } = useTranslation();
  const { stats, sessions } = useUser();

  // Hatırlatıcı
  const [reminderOn, setReminderOn] = useState(false);
  const [reminderId, setReminderId] = useState(null);

  // Pacer modal state
  const [pacerVisible, setPacerVisible] = useState(false);
  const [pacerType, setPacerType] = useState('426');

  // Checklist (geçici UI state)
  const [checklist, setChecklist] = useState({
    warmup: false,
    buddy: false,
    recovery: false,
  });

  // ÖNERİ (offline kural tabanlı)
  const suggestion = useMemo(() => {
    const { bestHoldSec = 0, avgHoldSec = 0, sessionsLast7 = 0 } = stats || {};
    let level = 'Beginner';
    if (bestHoldSec >= 60 && bestHoldSec < 120) level = 'Intermediate';
    if (bestHoldSec >= 120) level = 'Advanced';

    const baseHold = Math.max(30, Math.round((avgHoldSec || 45) * 0.9));
    const autoIncrease = level === 'Beginner' ? 1.1 : level === 'Intermediate' ? 1.08 : 1.05;
    const rounds = 3;

    const tr = i18n.language === 'tr';
    const text = tr
      ? `Son 7 günde ${sessionsLast7} seans, en iyi tutuş ${bestHoldSec}s. Bugün ${level} ile ${baseHold}s baz ve %${Math.round((autoIncrease - 1) * 100)} artış/round öneriyorum.`
      : `Last 7 days: ${sessionsLast7} sessions, best hold ${bestHoldSec}s. Try ${level} at ${baseHold}s base with +${Math.round((autoIncrease - 1) * 100)}% per round.`;

    return { level, baseHold, autoIncrease, rounds, text };
  }, [stats, i18n.language]);

  // GRAFİK
  const chartData = useMemo(() => {
    const last = (sessions || []).slice(0, 7).reverse();
    const fmt = (ts) =>
      new Date(ts || Date.now()).toLocaleDateString(
        i18n.language === 'tr' ? 'tr-TR' : 'en-US',
        { weekday: 'short' }
      );
    return {
      labels: last.map((s) => fmt(s.createdAt)),
      values: last.map((s) => Number(s.totalHoldSec || 0)),
    };
  }, [sessions, i18n.language]);

  // Hatırlatıcı toggle
  const toggleReminder = async (on) => {
    try {
      if (on) {
        const perm = await Notifications.getPermissionsAsync();
        if (perm.status !== 'granted') {
          const ask = await Notifications.requestPermissionsAsync();
          if (ask.status !== 'granted') {
            Alert.alert('Bildirim', 'İzin verilmedi.');
            return;
          }
        }
        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'ApneaTrainer',
            body: 'Bugünkü antrenmanını yapmaya hazır mısın?',
          },
          trigger: { hour: 19, minute: 0, repeats: true },
        });
        setReminderId(id);
        setReminderOn(true);
      } else {
        if (reminderId) await Notifications.cancelScheduledNotificationAsync(reminderId);
        setReminderId(null);
        setReminderOn(false);
      }
    } catch (e) {
      Alert.alert('Bildirim', e?.message ?? 'Hata');
    }
  };

  // Hızlı başlat
  const startSuggested = () => {
    navigation.navigate(suggestion.level, {
      baseHold: suggestion.baseHold,
      autoIncrease: suggestion.autoIncrease,
      rounds: suggestion.rounds,
    });
  };
  const startLevel = (level, baseHold, autoIncrease) => {
    navigation.navigate(level, { baseHold, autoIncrease, rounds: 3 });
  };

  // Mikro Meydan Okuma (CO₂ / O₂ merdiveni)
  const startCO2Ladder = () => {
    // dinlenme sabit mantığı yok ama +%10 ile mental tolerans için iş görür
    navigation.navigate('Beginner', { baseHold: 45, autoIncrease: 1.1, rounds: 3 });
  };
  const startO2Ladder = () => {
    // artan tutuş simülasyonu
    navigation.navigate('Intermediate', { baseHold: 60, autoIncrease: 1.15, rounds: 3 });
  };

  // Haftalık odak metni
  const weeklyFocus = useMemo(() => {
    const tr = i18n.language === 'tr';
    return tr
      ? 'Haftalık Odak: 1 gün CO₂ (kara), 1 gün teknik + diyafram, 1 gün O₂ (kara), 1 gün dinamik (buddy ile).'
      : 'Weekly Focus: 1 day CO₂ (dry), 1 day technique + diaphragm, 1 day O₂ (dry), 1 day dynamic (with buddy).';
  }, [i18n.language]);

  return (
    <GradientBackground>
      <ScrollView contentContainerStyle={S.container}>
        <Text style={S.title}>{t('ai_coach')}</Text>

        {/* Öneri + Hızlı uygulama */}
        <InfoCard
          title={
            i18n.language === 'tr'
              ? `İstatistik: En iyi ${stats?.bestHoldSec || 0}s • Ortalama ${stats?.avgHoldSec || 0}s • 7g ${stats?.sessionsLast7 || 0} seans`
              : `Stats: Best ${stats?.bestHoldSec || 0}s • Avg ${stats?.avgHoldSec || 0}s • 7d ${stats?.sessionsLast7 || 0} sessions`
          }
          subtitle={suggestion.text}
          right={
            <PrimaryButton
              title={i18n.language === 'tr' ? 'Öneriyi Başlat' : 'Start Suggestion'}
              onPress={startSuggested}
              style={{ minWidth: s(150) }}
            />
          }
        />

        {/* Hızlı Başlangıç */}
        <Text style={S.sectionTitle}>{i18n.language === 'tr' ? 'Hızlı Başlangıç' : 'Quick Start'}</Text>
        <View style={{ gap: s(8) }}>
          <PrimaryButton title="Beginner • base 45s • +10%" onPress={() => startLevel('Beginner', 45, 1.1)} />
          <PrimaryButton title="Intermediate • base 75s • +10%" onPress={() => startLevel('Intermediate', 75, 1.1)} />
          <PrimaryButton title="Advanced • base 100s • +7%" onPress={() => startLevel('Advanced', 100, 1.07)} />
          <PrimaryButton
            title={i18n.language === 'tr' ? 'Mini Test (1 Tur)' : 'Mini Test (1 Round)'}
            onPress={() => navigation.navigate('Beginner', { baseHold: 45, autoIncrease: 1.0, rounds: 1 })}
          />
        </View>

        {/* Mikro Meydan Okumalar */}
        <Text style={S.sectionTitle}>{i18n.language === 'tr' ? 'Mikro Meydan Okumalar' : 'Micro Challenges'}</Text>
        <View style={{ gap: s(8) }}>
          <PrimaryButton
            title={i18n.language === 'tr' ? 'CO₂ Merdiveni (Dinlenme Sabit)' : 'CO₂ Ladder (Rest Fixed)'}
            onPress={startCO2Ladder}
          />
          <PrimaryButton
            title={i18n.language === 'tr' ? 'O₂ Merdiveni (Tutuş Artan)' : 'O₂ Ladder (Hold Increasing)'}
            onPress={startO2Ladder}
          />
        </View>

        {/* Rehberli Nefes (Modal Pacer) */}
        <Text style={S.sectionTitle}>{i18n.language === 'tr' ? 'Rehberli Nefes' : 'Guided Breathing'}</Text>
        <View style={{ gap: s(8) }}>
          <PrimaryButton
            title={i18n.language === 'tr' ? '4-2-6 Sakin Nefes (≈2 dk)' : '4-2-6 Calm (≈2 min)'}
            onPress={() => {
              setPacerType('426');
              setPacerVisible(true);
            }}
          />
          <PrimaryButton
            title="Box 4-4-4-4 (≈2 min)"
            onPress={() => {
              setPacerType('box');
              setPacerVisible(true);
            }}
          />
        </View>

        {/* Grafik */}
        <ChartCard
          title={
            i18n.language === 'tr'
              ? 'Son 7 Seans (Toplam Tutuş - s)'
              : 'Last 7 Sessions (Total Hold - s)'
          }
          data={chartData}
        />

        {/* Haftalık Odak + Hatırlatıcı */}
        <InfoCard
          title={i18n.language === 'tr' ? 'Haftalık Odak' : 'Weekly Focus'}
          subtitle={weeklyFocus}
          right={
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: 'white', marginBottom: 6, fontWeight: '700' }}>
                19:00 {i18n.language === 'tr' ? 'Hatırlatıcı' : 'Reminder'}
              </Text>
              <Switch value={reminderOn} onValueChange={toggleReminder} />
            </View>
          }
        />

        {/* Ön-alıştırma Checklist */}
        <View style={S.card}>
          <Text style={S.cardTitle}>
            {i18n.language === 'tr' ? 'Ön Alıştırma Kontrol Listesi' : 'Pre-Session Checklist'}
          </Text>
          <CheckRow
            label={i18n.language === 'tr' ? 'Isınma / Mobilizasyon' : 'Warm-up / Mobility'}
            value={checklist.warmup}
            onChange={(v) => setChecklist((c) => ({ ...c, warmup: v }))}
          />
          <CheckRow
            label={i18n.language === 'tr' ? 'Buddy / Göz Teması' : 'Buddy / Eye Contact'}
            value={checklist.buddy}
            onChange={(v) => setChecklist((c) => ({ ...c, buddy: v }))}
          />
          <CheckRow
            label={i18n.language === 'tr' ? 'Recovery Nefesi Biliniyor' : 'Recovery Breathing Ready'}
            value={checklist.recovery}
            onChange={(v) => setChecklist((c) => ({ ...c, recovery: v }))}
          />
        </View>

        <Text style={S.disclaimer}>
          {i18n.language === 'tr'
            ? 'Uyarı: Bu uygulama tıbbi tavsiye değildir. Suda çalışmalar daima buddy ile yapılmalıdır.'
            : 'Disclaimer: This is not medical advice. Water sessions must always be done with a buddy.'}
        </Text>
      </ScrollView>

      {/* Nefes Pacer Modal */}
      <BreathPacer
        visible={pacerVisible}
        type={pacerType}
        onClose={() => setPacerVisible(false)}
      />
    </GradientBackground>
  );
}

/* --------------------------- Küçük yardımcılar --------------------------- */
function CheckRow({ label, value, onChange }) {
  return (
    <View style={S.row}>
      <Text style={S.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

/* --------------------------------- Stiller -------------------------------- */
const S = StyleSheet.create({
  container: { padding: s(20), paddingTop: s(40), gap: s(12) },
  title: { color: 'white', fontWeight: '900', fontSize: ms(20), marginBottom: s(4), letterSpacing: 0.3 },
  sectionTitle: { color: 'white', fontWeight: '800', fontSize: ms(14), opacity: 0.9, marginTop: s(6) },

  card: {
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: s(12),
  },
  cardTitle: { color: 'white', fontWeight: '800', fontSize: ms(16), marginBottom: s(8) },

  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: s(8) },
  rowLabel: { color: 'white', fontSize: ms(13), fontWeight: '700' },

  disclaimer: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: ms(12),
    marginTop: s(8),
    lineHeight: ms(18),
  },
});

/* ----------------------------- Pacer stilleri ----------------------------- */
const P = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
  },
  title: { color: 'white', fontWeight: '900', fontSize: 18, marginBottom: 8 },
  phase: { color: 'white', fontWeight: '700', fontSize: 16, opacity: 0.95, marginTop: 2 },
  counter: { color: 'white', fontWeight: '900', fontSize: 42, marginVertical: 8, letterSpacing: 0.5 },
  sub: { color: 'rgba(255,255,255,0.85)' },
  btn: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
  },
  btnTxt: { color: '#fff', fontWeight: '800' },
});
