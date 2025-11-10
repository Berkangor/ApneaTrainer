// screens/Login.js
import React, { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable, Alert,
  KeyboardAvoidingView, Platform, ScrollView
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { ms, s } from '../utils/responsive';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { t } = useTranslation();
  const { login, register, resetPassword } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState({ email: false, pw: false });

  const errors = useMemo(() => {
    const e = {};
    if (touched.email && !emailRegex.test(email)) e.email = t('err_invalid_email');
    if (touched.pw && pw.length < 6) e.pw = t('err_pw_short');
    return e;
  }, [email, pw, touched, t]);

  const canSubmit =
    emailRegex.test(email) &&
    pw.length >= 6 &&
    !submitting;

  const onSubmit = async () => {
    if (!canSubmit) {
      setTouched({ email: true, pw: true });
      return;
    }
    try {
      setSubmitting(true);
      if (mode === 'login') {
        await login(email.trim(), pw);
      } else {
        await register(email.trim(), pw);
        Alert.alert(t('register_success_title'), t('register_success_body'));
      }
    } catch (e) {
      Alert.alert(t('error'), e?.message || t('unknown_error'));
    } finally {
      setSubmitting(false);
    }
  };

  const onForgot = async () => {
    if (!emailRegex.test(email)) {
      Alert.alert(t('forgot_title'), t('forgot_need_email'));
      return;
    }
    try {
      setSubmitting(true);
      await resetPassword(email.trim());
      Alert.alert(t('forgot_title'), t('forgot_sent'));
    } catch (e) {
      Alert.alert(t('error'), e?.message || t('unknown_error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GradientBackground>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={S.container} keyboardShouldPersistTaps="handled">
          <Text style={S.title}>
            {mode === 'login' ? t('login') : t('register')}
          </Text>

          {/* EMAIL */}
          <Text style={S.label}>{t('email')}</Text>
          <TextInput
            style={[S.input, errors.email && S.inputErr]}
            placeholder={t('email')}
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            returnKeyType="next"
            onBlur={() => setTouched((v) => ({ ...v, email: true }))}
          />
          {errors.email ? <Text style={S.err}>{errors.email}</Text> : null}

          {/* PASSWORD */}
          <Text style={[S.label, { marginTop: s(8) }]}>{t('password')}</Text>
          <View style={[S.input, S.inputRow, errors.pw && S.inputErr]}>
            <TextInput
              style={S.inputFlex}
              placeholder={t('password')}
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={pw}
              onChangeText={setPw}
              secureTextEntry={!showPw}
              autoComplete="password"
              onBlur={() => setTouched((v) => ({ ...v, pw: true }))}
            />
            <Pressable onPress={() => setShowPw((v) => !v)} hitSlop={8}>
              <Ionicons name={showPw ? 'eye-off-outline' : 'eye-outline'} size={s(18)} color="white" />
            </Pressable>
          </View>
          {errors.pw ? <Text style={S.err}>{errors.pw}</Text> : null}

          {/* SUBMIT */}
          <PrimaryButton
            title={submitting ? t('loading') : (mode === 'login' ? t('login') : t('register'))}
            onPress={onSubmit}
            disabled={!canSubmit}
            style={{ marginTop: s(10) }}
          />

          {/* MODE TOGGLE */}
          <Pressable
            onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
            style={{ marginTop: s(12) }}
          >
            <Text style={S.link}>
              {mode === 'login' ? t('switch_to_register') : t('switch_to_login')}
            </Text>
          </Pressable>

          {/* FORGOT */}
          {mode === 'login' ? (
            <Pressable onPress={onForgot} style={{ marginTop: s(10) }}>
              <Text style={S.link}>{t('forgot_password')}</Text>
            </Pressable>
          ) : null}

          {/* GOOGLE (şimdilik şablon) */}
          <View style={{ height: s(12) }} />
          <Text style={S.note}>{t('google_signin_note')}</Text>
          <PrimaryButton
            title="Continue with Google (Template)"
            onPress={() => {}}
            style={{ marginTop: s(8) }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientBackground>
  );
}

const S = StyleSheet.create({
  container: { flexGrow: 1, padding: s(20), paddingTop: s(80) },
  title: { color: 'white', fontSize: ms(22), fontWeight: '900', marginBottom: s(12), letterSpacing: 0.3 },
  label: { color: 'rgba(255,255,255,0.92)', fontSize: ms(13), fontWeight: '700', marginBottom: s(6) },
  input: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 12,
    paddingHorizontal: s(12),
    paddingVertical: s(10),
    color: 'white',
    backgroundColor: 'rgba(255,255,255,0.08)'
  },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
  inputFlex: { flex: 1, color: 'white', fontSize: ms(14) },
  inputErr: { borderColor: '#ff9b9b' },
  err: { color: '#ffb3b3', fontSize: ms(11), marginTop: s(4) },

  link: { color: 'white', textDecorationLine: 'underline', fontSize: ms(13) },
  note: { color: 'rgba(255,255,255,0.85)', fontSize: ms(12) }
});
