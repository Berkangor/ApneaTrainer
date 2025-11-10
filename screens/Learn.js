// screens/Learn.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  Share,
  Platform,
  UIManager,
  LayoutAnimation,
  Alert,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { useTranslation } from 'react-i18next';
import { ms, s } from '../utils/responsive';

// (İSTEĞE BAĞLI) Kopyalama için: npx expo install expo-clipboard
let Clipboard;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Clipboard = require('expo-clipboard');
} catch (e) {
  Clipboard = null;
}

// Android'de layout animasyonunu aç
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function Learn() {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [openKeys, setOpenKeys] = useState(new Set(['intro'])); // varsayılan açık bölüm
  const scrollRef = useRef(null);

  // i18n'den bölümleri üret
  const sections = useMemo(() => {
    const keys = [
      'intro',
      'co2',
      'o2',
      'diaphragm',
      'apnea',
      'hyperventilation',
      'surface',
      'rescue',
      'eq_advanced',
      'gear',
      'glossary',
      'plan',
    ];
    return keys.map((key) => ({
      key,
       title: t(`learnScreen.sections.${key}.title`),
       kicker: t(`learnScreen.sections.${key}.kicker`),
       body: t(`learnScreen.sections.${key}.body`),
    }));
    // Dil değişince yeniden derle
  }, [i18n.language, t]);

  // Arama filtresi (başlık/kicker/gövde)
  const filtered = useMemo(() => {
   const q = (query ?? '').trim().toLowerCase();
    if (!q) return sections;
   const toL = (x) => String(x ?? '').toLowerCase();
  return sections.filter((s) => toL(s.title).includes(q) || toL(s.kicker).includes(q) || toL(s.body).includes(q));
  }, [query, sections]);

  const onToggle = (key) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const onCopy = async (text) => {
    try {
      if (Clipboard?.setStringAsync) {
        await Clipboard.setStringAsync(text);
        Alert.alert(t('commonCopied'), t('commonCopiedBody'));
      } else {
        Alert.alert('Clipboard', 'Install: expo-clipboard');
      }
    } catch {
      Alert.alert(t('error') || 'Error', t('unknown_error') || 'Copy failed.');
    }
  };

  const onShare = async (text) => {
    try {
      await Share.share({ message: text });
    } catch {
      Alert.alert(t('error') || 'Error', t('unknown_error') || 'Share failed.');
    }
  };

  useEffect(() => {
    // Arama yapınca başa sar
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: true });
  }, [query]);

  const allOpen = filtered.every((s) => openKeys.has(s.key));
  const toggleAll = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    if (allOpen) {
      setOpenKeys(new Set());
    } else {
      setOpenKeys(new Set(filtered.map((s) => s.key)));
    }
  };

  return (
    <GradientBackground>
      <ScrollView ref={scrollRef} contentContainerStyle={S.container}>
       <Text style={S.screenTitle}>{t('learnScreen.title')}</Text>
        <View style={S.searchRow}>
          <TextInput
            placeholder={t('learnScreen.searchPlaceholder')}
            placeholderTextColor="rgba(255,255,255,0.6)"
            style={S.search}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          <Pressable onPress={toggleAll} style={S.toggleAllBtn}>
            <Text style={S.toggleAllTxt}>{allOpen ? '−' : '+'}</Text>
          </Pressable>
        </View>

        {filtered.map((sec) => (
          <Section
            key={sec.key}
            title={sec.title}
            kicker={sec.kicker}
            body={sec.body}
            isOpen={openKeys.has(sec.key)}
            onToggle={() => onToggle(sec.key)}
            onCopy={() => onCopy(`${sec.title}\n\n${sec.body}`)}
            onShare={() => onShare(`${sec.title}\n\n${sec.body}`)}
            t={t}
          />
        ))}

        <Text style={S.disclaimer}>{t('learnScreen.disclaimer')}</Text>
      </ScrollView>
    </GradientBackground>
  );
}

function Section({ title, kicker, body, isOpen, onToggle, onCopy, onShare, t }) {
  return (
    <View style={S.card}>
      <Pressable onPress={onToggle} style={S.cardHeader} android_ripple={{ color: 'rgba(255,255,255,0.05)' }}>
        <View style={{ flex: 1 }}>
          {!!kicker && <Text style={S.cardKicker}>{kicker}</Text>}
          <Text style={S.cardTitle}>{title}</Text>
        </View>
        <Text style={S.chevron}>{isOpen ? '▲' : '▼'}</Text>
      </Pressable>

      {isOpen && (
        <View style={S.cardBody}>
          <Text style={S.bodyText}>{body}</Text>
          <View style={S.actions}>
            <Pressable onPress={onCopy} style={S.actionBtn}>
             <Text style={S.actionText}>{t('learnScreen.actions.copy')}</Text>
            </Pressable>
            <Pressable onPress={onShare} style={S.actionBtn}>
              <Text style={S.actionText}>{t('learnScreen.actions.share')}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

/* --------------------------------- Stiller -------------------------------- */
const S = StyleSheet.create({
  container: { padding: s(20), paddingTop: s(40), gap: s(12) },
  screenTitle: {
    color: 'white',
    fontWeight: '900',
    fontSize: ms(22),
    marginBottom: s(4),
    letterSpacing: 0.3,
  },
  searchRow: { flexDirection: 'row', gap: s(8), alignItems: 'center' },
  search: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    paddingHorizontal: s(14),
    paddingVertical: s(10),
    color: 'white',
    fontSize: ms(13),
  },
  toggleAllBtn: {
    width: s(40),
    height: s(40),
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)'
  },
  toggleAllTxt: { color: 'white', fontWeight: '900', fontSize: ms(18), lineHeight: ms(18) },

  card: {
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)'
  },
  cardHeader: {
    paddingHorizontal: s(14),
    paddingVertical: s(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(12),
  },
  cardKicker: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: ms(11),
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  cardTitle: {
    color: 'white',
    fontWeight: '800',
    fontSize: ms(16),
  },
  chevron: { color: 'white', opacity: 0.85, fontSize: ms(16), marginLeft: s(6) },

  cardBody: { paddingHorizontal: s(14), paddingBottom: s(14), gap: s(10) },
  bodyText: { color: 'white', opacity: 0.95, lineHeight: ms(20), fontSize: ms(13) },

  actions: { flexDirection: 'row', gap: s(8), marginTop: s(4) },
  actionBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    paddingHorizontal: s(12),
    paddingVertical: s(8),
  },
  actionText: { color: 'white', fontWeight: '700', fontSize: ms(12) },

  disclaimer: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: ms(12),
    marginTop: s(8),
    lineHeight: ms(18),
  },
});
