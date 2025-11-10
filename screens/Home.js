// screens/Home.js
import React, { useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, Image, Pressable, SafeAreaView, ScrollView
} from 'react-native';
import { useTranslation } from 'react-i18next';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import MotivationalQuote from '../components/MotivationalQuote';
import { useUser } from '../context/UserContext';
import { ms, s } from '../utils/responsive';
import { Asset } from 'expo-asset';

export default function Home({ navigation }) {
  const { t, i18n } = useTranslation();
  const { sessions = [] } = useUser?.() || {};

  // Yerel görseli önceden yükle (ilk açılışta beyaz ekranı azaltır)
  useEffect(() => {
    const asset = Asset.fromModule(require('../assets/images/ocean1.jpg'));
    asset.downloadAsync().catch(() => {});
  }, []);

  const last = useMemo(() => {
    if (!sessions.length) return null;
    return sessions[sessions.length - 1];
  }, [sessions]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 5) return t('greeting_night');
    if (h < 12) return t('greeting_morning');
    if (h < 18) return t('greeting_afternoon');
    return t('greeting_evening');
  }, [t, i18n.language]);

  return (
    <GradientBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={S.container}>
          {/* HERO */}
          <View style={S.heroWrap} accessible accessibilityRole="image" accessibilityLabel="Ocean background">
            <Image source={require('../assets/images/ocean1.jpg')} style={S.hero} />
            <View style={S.heroOverlay} />
            <View style={S.heroTextBox}>
              <Text style={S.greeting}>{greeting}</Text>
              <Text style={S.title}>{t('home_title')}</Text>
            </View>
          </View>

          {/* MOTIVATION */}
          <MotivationalQuote t={t} lang={i18n.language} />
          <View style={{ height: s(14) }} />

          {/* CTA */}
          <PrimaryButton title={t('start_training')} onPress={() => navigation.navigate('Training')} />
          <View style={{ height: s(8) }} />
          <PrimaryButton title={t('ai_suggestion')} onPress={() => navigation.navigate('AICoach')} />

          {/* QUICK ACTIONS */}
          <View style={{ height: s(14) }} />
          <Text style={S.sectionTitle}>{t('quick_actions')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={S.qaRow}>
            <QuickAction
              label={t('mini_test')}
              onPress={() => navigation.navigate('MiniTest')}
            />
            <QuickAction
              label={t('learn')}
              onPress={() => navigation.navigate('Learn')}
            />
            <QuickAction
              label={t('profile')}
              onPress={() => navigation.navigate('Profile')}
            />
          </ScrollView>

          {/* LAST SESSION (varsa) */}
          {last ? (
            <>
              <View style={{ height: s(10) }} />
              <Text style={S.sectionTitle}>{t('last_session')}</Text>
              <View style={S.lastCard}>
                <Text style={S.lastLine}>
                  {t('last_total_hold')}: <Text style={S.lastVal}>{last.totalHoldSec ?? 0} s</Text>
                </Text>
                {!!last.rounds && (
                  <Text style={S.lastLine}>
                    {t('last_rounds')}: <Text style={S.lastVal}>{last.rounds}</Text>
                  </Text>
                )}
                {!!last.bestHoldSec && (
                  <Text style={S.lastLine}>
                    {t('last_best')}: <Text style={S.lastVal}>{last.bestHoldSec} s</Text>
                  </Text>
                )}
                <View style={{ height: s(8) }} />
                <PrimaryButton
                  title={t('continue_training')}
                  onPress={() => navigation.navigate('Training', { resumeFrom: last?.id || null })}
                />
              </View>
            </>
          ) : null}

          <View style={{ height: s(16) }} />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

function QuickAction({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={S.qa}>
      <Text style={S.qaText}>{label}</Text>
    </Pressable>
  );
}

const S = StyleSheet.create({
  container: { padding: s(20), paddingTop: s(20) },

  heroWrap: { position: 'relative', width: '100%', height: s(160), borderRadius: 16, overflow: 'hidden', marginBottom: s(14) },
  hero: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.28)' },
  heroTextBox: { position: 'absolute', left: s(16), bottom: s(14) },
  greeting: { color: 'rgba(255,255,255,0.95)', fontSize: ms(12), fontWeight: '700', letterSpacing: 0.3 },
  title: { color: 'white', fontSize: ms(20), fontWeight: '900', marginTop: s(2), letterSpacing: 0.3 },

  sectionTitle: { color: 'white', fontSize: ms(14), fontWeight: '800', marginBottom: s(8), letterSpacing: 0.2 },

  qaRow: { gap: s(8), paddingRight: s(8) },
  qa: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: s(12),
    paddingVertical: s(10),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    marginRight: s(8)
  },
  qaText: { color: 'rgba(255,255,255,0.95)', fontWeight: '700', fontSize: ms(12) },

  lastCard: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: s(14)
  },
  lastLine: { color: 'rgba(255,255,255,0.9)', fontSize: ms(12), marginTop: s(2) },
  lastVal: { color: 'white', fontWeight: '900' }
});
