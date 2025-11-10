
// screens/AICoach.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import { useTranslation } from 'react-i18next';
import { getAICoachSuggestion } from '../utils/ai';
import { useUser } from '../context/UserContext';

export default function AICoach({ navigation }) {
  const { t } = useTranslation();
  const { stats } = useUser();
  const [suggestion, setSuggestion] = useState('');

  useEffect(() => {
    (async () => setSuggestion(await getAICoachSuggestion(stats)))();
  }, [stats]);

  return (
    <GradientBackground>
      <View style={styles.container}>
        <Text style={styles.title}>{t('ai_coach')}</Text>
        <Text style={styles.suggestion}>{suggestion}</Text>
        <PrimaryButton title={t('apply_to_training')} onPress={() => navigation.navigate('Training', { suggestion })} />
      </View>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 40 },
  title: { color: 'white', fontWeight: '800', fontSize: 18, marginBottom: 12 },
  suggestion: { color: 'white', marginBottom: 16 },
});
