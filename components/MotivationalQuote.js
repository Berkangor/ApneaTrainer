// components/MotivationalQuote.js
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMotivationalQuote } from '../utils/ai';
import { ms, s } from '../utils/responsive';

let Haptics;
try {
  // Opsiyonel: npx expo install expo-haptics
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Haptics = require('expo-haptics');
} catch { Haptics = null; }

const makeCacheKey = (lang) => `mq:${lang || 'en'}:${new Date().toISOString().slice(0, 10)}`;

export default function MotivationalQuote({ t, lang, onApply }) {
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorKey, setErrorKey] = useState(null);
  const recentRef = useRef(new Set()); // aynı oturumda tekrarları azalt

  const load = useCallback(async ({ useCache = true } = {}) => {
    if (loading) return;
    setErrorKey(null);
    setLoading(true);
    const key = makeCacheKey(lang);

    try {
      // 1) Günlük cache’i hemen göster (varsa)
      if (useCache) {
        const cached = await AsyncStorage.getItem(key);
        if (cached) setQuote(cached);
      }

      // 2) Taze alıntıyı getir
      const fresh = await getMotivationalQuote(lang);

      if (fresh) {
        // Aynı oturumda tekrarı azalt
        if (!recentRef.current.has(fresh)) {
          setQuote(fresh);
          recentRef.current.add(fresh);
          if (recentRef.current.size > 10) {
            const first = recentRef.current.values().next().value;
            recentRef.current.delete(first);
          }
          await AsyncStorage.setItem(key, fresh);
        } else if (!quote) {
          // Hiç alıntı yoksa yine de göster
          setQuote(fresh);
        }
      } else if (!quote) {
        setErrorKey('no_quote');
      }
    } catch {
      if (!quote) setErrorKey('fetch_error');
    } finally {
      setLoading(false);
    }
  }, [lang, loading, quote]);

  useEffect(() => { load({ useCache: true }); }, [lang]);

  const onReload = async () => {
    if (Haptics?.selectionAsync) try { await Haptics.selectionAsync(); } catch {}
    load({ useCache: false });
  };

  const handleApply = () => {
    if (onApply && quote) onApply(quote);
  };

  return (
    <View style={S.wrap}>
      <Text style={S.title}>{t('today_quote')}</Text>

      {loading && !quote ? (
        <View style={S.loadingRow}>
          <ActivityIndicator />
          <Text style={S.loadingTxt}>{t('loading') || 'Loading...'}</Text>
        </View>
      ) : (
        <Text style={S.quote}>"{quote}"</Text>
      )}

      {!!errorKey && (
        <Text style={S.error}>
          {t('error_generic') || 'Something went wrong.'}
        </Text>
      )}

      <View style={S.actions}>
        <Pressable onPress={onReload} style={S.btn} android_ripple={{ color: 'rgba(255,255,255,0.12)' }}>
          <Text style={S.btnTxt}>{loading ? (t('loading') || 'Loading...') : t('get_new_quote')}</Text>
        </Pressable>

        {!!onApply && !!quote && (
          <Pressable onPress={handleApply} style={[S.btn, S.btnGhost]} android_ripple={{ color: 'rgba(255,255,255,0.12)' }}>
            <Text style={S.btnTxt}>{t('apply_to_training')}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const S = StyleSheet.create({
  wrap: { backgroundColor: 'rgba(255,255,255,0.12)', padding: s(16), borderRadius: 16 },
  title: { color: 'white', opacity: 0.9, marginBottom: s(8), fontSize: ms(14), fontWeight: '700', letterSpacing: 0.3 },
  quote: { color: 'white', fontSize: ms(16), lineHeight: ms(22) },
  actions: { flexDirection: 'row', gap: s(8), marginTop: s(10) },
  btn: { paddingVertical: s(8), paddingHorizontal: s(12), borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)' },
  btnGhost: { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  btnTxt: { color: 'white', fontWeight: '700' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: s(8) },
  loadingTxt: { color: 'rgba(255,255,255,0.9)' },
  error: { color: '#ffd2d2', marginTop: s(6) },
});
