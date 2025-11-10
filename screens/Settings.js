// screens/Settings.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Switch, Platform, Alert, Linking, SafeAreaView } from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import * as Notifications from 'expo-notifications';
import { loadSettings, saveSettings } from '../utils/storage';
import { ms, s } from '../utils/responsive';

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { logout, setColorScheme /* , colorScheme */ } = useAuth();

  const [notifEnabled, setNotifEnabled] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [loading, setLoading] = useState(true);

  // ---- İlk yükleme: kaydedilmiş ayarları çek ----
  useEffect(() => {
    (async () => {
      const st = await loadSettings();
      if (st?.lang) i18n.changeLanguage(st.lang);
      if (st?.theme) {
        setIsDark(st.theme === 'dark');
        setColorScheme(st.theme);
      }
      if (st?.notifEnabled) setNotifEnabled(!!st.notifEnabled);

      // Android bildirim kanalı
      if (Platform.OS === 'android') {
        try {
          await Notifications.setNotificationChannelAsync('daily', {
            name: 'Daily Reminders',
            importance: Notifications.AndroidImportance.HIGH,
            sound: 'default',
            vibrationPattern: [0, 250, 250, 250],
            lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
          });
        } catch {}
      }
      setLoading(false);
    })();
  }, []);

  // ---- Dil toggle ----
  const toggleLang = async () => {
    const next = i18n.language === 'tr' ? 'en' : 'tr';
    await i18n.changeLanguage(next);
    await saveSettings({ lang: next });
  };

  // ---- Tema toggle ----
  const toggleTheme = async () => {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    const theme = nextIsDark ? 'dark' : 'light';
    setColorScheme(theme);
    await saveSettings({ theme });
  };

  // ---- Bildirim toggle (izin akışı + planlama) ----
  const toggleNotif = async () => {
    const wantEnable = !notifEnabled;

    if (wantEnable) {
      // izin
      let perms = await Notifications.getPermissionsAsync();
      if (perms.status !== 'granted') {
        perms = await Notifications.requestPermissionsAsync();
      }
      if (perms.status !== 'granted') {
        Alert.alert(
          'Permission required',
          'Notifications are disabled. You can enable them from system settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
        setNotifEnabled(false);
        await saveSettings({ notifEnabled: false });
        return;
      }

      // önce eski planları iptal et
      await Notifications.cancelAllScheduledNotificationsAsync();

      // günlük 09:00 (cihaz saat dilimi)
      await Notifications.scheduleNotificationAsync({
        content: { title: 'ApneaTrainer', body: t('today_quote') || 'Remember to train today!' },
        trigger: { hour: 9, minute: 0, repeats: true, channelId: Platform.OS === 'android' ? 'daily' : undefined },
      });

      setNotifEnabled(true);
      await saveSettings({ notifEnabled: true });
    } else {
      await Notifications.cancelAllScheduledNotificationsAsync();
      setNotifEnabled(false);
      await saveSettings({ notifEnabled: false });
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={S.container}>
          <Text style={S.title}>{t('settings')}</Text>

          <Card>
            <Row
              label={`${t('language')}: ${i18n.language === 'tr' ? t('turkish') : t('english')}`}
              value
              onChange={toggleLang}
            />
            <Divider />
            <Row
              label={`${t('theme')}: ${isDark ? t('dark') : t('light')}`}
              value={isDark}
              onChange={toggleTheme}
            />
          </Card>

          <Card>
            <Row
              label={t('notifications')}
              value={notifEnabled}
              onChange={toggleNotif}
              disabled={loading}
            />
            <Text style={S.helper}>
              {t('learn.disclaimer')}
            </Text>
          </Card>

          <View style={{ height: s(16) }} />
          <Text onPress={logout} style={S.logout}>{t('logout')}</Text>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

// ---- UI küçük parçalar ----
function Card({ children }) {
  return <View style={S.card}>{children}</View>;
}
function Divider() {
  return <View style={S.divider} />;
}
function Row({ label, value = false, onChange, disabled = false }) {
  return (
    <View style={S.row}>
      <Text style={S.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} disabled={disabled} />
    </View>
  );
}

// ---- stiller ----
const S = StyleSheet.create({
  container: { flex: 1, padding: s(20), paddingTop: s(24), gap: s(16) },
  title: { color: 'white', fontWeight: '900', fontSize: ms(20), letterSpacing: 0.3 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: s(14),
    paddingVertical: s(6)
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: s(12) },
  rowLabel: { color: 'white', fontSize: ms(14) },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.12)' },
  helper: { color: 'rgba(255,255,255,0.85)', fontSize: ms(11), lineHeight: ms(16), marginTop: s(6) },
  logout: { color: '#ffdddd', textDecorationLine: 'underline', fontSize: ms(14), alignSelf: 'center' }
});
