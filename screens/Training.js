// screens/Training.js
import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useTranslation } from 'react-i18next';
import GradientBackground from '../components/GradientBackground';
import LevelTile from '../components/LevelTile';
import { ms, s } from '../utils/responsive';

export default function Training({ navigation, route }) {
  const { t } = useTranslation();
  const suggestion = route?.params?.suggestion || null;

  return (
    <GradientBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={S.container}>
          <Text style={S.title}>{t('training')}</Text>

          {suggestion ? (
            <View style={S.infoCard}>
              <Text style={S.infoTitle}>{t('ai_coach')}</Text>
              <Text style={S.infoText}>{suggestion}</Text>
            </View>
          ) : null}

          <View style={S.grid}>
            <LevelTile
              title={t('beginner')}
              subtitle="CO₂/O₂ dengeli, hafif-orta yük"
              icon="leaf-outline"
              onPress={() => navigation.navigate('Beginner', { suggestion })}
            />
            <LevelTile
              title={t('intermediate')}
              subtitle="Daha uzun tutuş, sabit dinlenme"
              icon="speedometer-outline"
              onPress={() => navigation.navigate('Intermediate')}
            />
            <LevelTile
              title={t('advanced')}
              subtitle="Yüksek tolerans, kısa recovery"
              icon="flame-outline"
              onPress={() => navigation.navigate('Advanced')}
            />
            <LevelTile
              title={t('custom_plan')}
              subtitle="Kendi adım sürelerinle"
              icon="construct-outline"
              onPress={() => navigation.navigate('CustomPlan')}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const S = StyleSheet.create({
  container: { paddingHorizontal: s(18), paddingTop: s(18), paddingBottom: s(24), gap: s(14) },
  title: { color: 'white', fontSize: ms(22), fontWeight: '900', letterSpacing: 0.3, marginBottom: s(4) },
  grid: { gap: s(10) },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: s(14)
  },
  infoTitle: { color: 'white', fontSize: ms(13), opacity: 0.9, fontWeight: '800', marginBottom: 4 },
  infoText: { color: 'rgba(255,255,255,0.92)', fontSize: ms(12), lineHeight: ms(18) }
});
