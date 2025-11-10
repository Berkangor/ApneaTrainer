// screens/Profile.js
import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import GradientBackground from '../components/GradientBackground';
import ChartCard from '../components/ChartCard';
import PrimaryButton from '../components/PrimaryButton';
import { useUser } from '../context/UserContext';
import { useTranslation } from 'react-i18next';
import { ms, s } from '../utils/responsive';

export default function Profile() {
  const { t } = useTranslation();
  const { sessions = [], profile, updateProfile } = useUser();
  const [name, setName] = useState(profile?.displayName || '');
  const [saving, setSaving] = useState(false);

  // Son 7 seans + istatistikler
  const { chartData, hasData, stats } = useMemo(() => {
    const last7 = sessions.slice(-7); // en son 7
    const values = last7.map(s => Number(s?.totalHoldSec || 0));
    const labels = last7.map((_, i) => `${i + 1}`);
    const totalSessions = sessions.length;
    const pb = sessions.reduce((m, s) => Math.max(m, Number(s?.totalHoldSec || 0)), 0);
    const avg7 = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;

    return {
      chartData: { labels, values },
      hasData: values.some(v => v > 0),
      stats: { totalSessions, pb, avg7 }
    };
  }, [sessions]);

  const canSave = name.trim().length >= 2 && name.trim() !== (profile?.displayName || '');

  const onSave = async () => {
    const displayName = name.trim();
    try {
      setSaving(true);
      await Promise.resolve(updateProfile({ displayName })); // sync/async fark etmeksizin
      Alert.alert(t('profile_saved_title'), t('profile_saved_body'));
    } catch (e) {
      Alert.alert(t('error'), t('profile_save_error'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={S.container} keyboardShouldPersistTaps="handled">
          <Text style={S.title}>{t('profile')}</Text>

          {/* Ad alanı */}
          <Text style={S.label}>{t('display_name')}</Text>
          <TextInput
            style={S.input}
            value={name}
            onChangeText={setName}
            placeholder={t('your_name')}
            placeholderTextColor="rgba(255,255,255,0.5)"
            maxLength={40}
            autoCapitalize="words"
          />
          <PrimaryButton
            title={saving ? t('saving') : t('save')}
            disabled={!canSave || saving}
            onPress={onSave}
          />

          {/* İstatistikler */}
          <View style={S.statsRow}>
            <StatBox label={t('stat_total_sessions')} value={String(stats.totalSessions)} />
            <StatBox label={t('stat_pb_sec')} value={String(stats.pb)} />
            <StatBox label={t('stat_avg7_sec')} value={String(stats.avg7)} />
          </View>

          {/* Grafik veya boş durum */}
          <View style={{ height: s(12) }} />
          <Text style={S.sectionTitle}>{t('last_sessions_title')}</Text>
          {hasData ? (
            <ChartCard title={t('last_sessions_subtitle')} data={chartData} />
          ) : (
            <EmptyBox text={t('no_sessions_yet')} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

function StatBox({ label, value }) {
  return (
    <View style={S.statBox}>
      <Text style={S.statVal}>{value}</Text>
      <Text style={S.statLabel}>{label}</Text>
    </View>
  );
}
function EmptyBox({ text }) {
  return (
    <View style={S.emptyBox}>
      <Text style={S.emptyText}>{text}</Text>
    </View>
  );
}

const S = StyleSheet.create({
  container: { flexGrow: 1, padding: s(20), paddingTop: s(40) },
  title: { color: 'white', fontWeight: '900', fontSize: ms(20), marginBottom: s(12), letterSpacing: 0.3 },

  label: { color: 'rgba(255,255,255,0.92)', marginTop: s(8), marginBottom: s(6), fontSize: ms(13), fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 12,
    paddingHorizontal: s(12),
    paddingVertical: s(10),
    color: 'white',
    marginBottom: s(12),
    fontSize: ms(14),
    backgroundColor: 'rgba(255,255,255,0.08)'
  },

  statsRow: { flexDirection: 'row', gap: s(10), marginTop: s(6) },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    paddingVertical: s(10),
    paddingHorizontal: s(10),
    alignItems: 'center'
  },
  statVal: { color: 'white', fontSize: ms(18), fontWeight: '900' },
  statLabel: { color: 'rgba(255,255,255,0.85)', fontSize: ms(11), marginTop: s(4), textAlign: 'center' },

  sectionTitle: { color: 'white', fontSize: ms(14), fontWeight: '800', marginBottom: s(6), marginTop: s(8) },

  emptyBox: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: s(16),
    alignItems: 'center'
  },
  emptyText: { color: 'rgba(255,255,255,0.85)', fontSize: ms(12), textAlign: 'center' }
});
