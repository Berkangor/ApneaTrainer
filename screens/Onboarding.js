// screens/Onboarding.js
import React, { useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useWindowDimensions,
  Animated,
  SafeAreaView,
  Platform,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import PrimaryButton from '../components/PrimaryButton';
import { useTranslation } from 'react-i18next';
import { setOnboardingDone } from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { ms, s } from '../utils/responsive'; // önceki mesajlarda verdiğim helper

export default function Onboarding() {
  const { t } = useTranslation();
  const { setShowOnboarding } = useAuth();
  const { width } = useWindowDimensions();

  const slides = useMemo(() => ([
    { key: 'focus',  title: t('onboarding.focus')  },
    { key: 'breathe', title: t('onboarding.breathe') },
    { key: 'goal',   title: t('onboarding.goal')   },
  ]), [t]);

  const [index, setIndex] = useState(0);
  const scrollRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleStart = async () => {
    await setOnboardingDone();
    setShowOnboarding(false);
  };

  const goNext = () => {
    const next = Math.min(index + 1, slides.length - 1);
    if (next === index) return;
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const onMomentumEnd = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    setIndex(i);
  };

  return (
    <GradientBackground>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Skip */}
        <View style={S.topBar}>
          <Pressable hitSlop={10} onPress={handleStart}>
            <Text style={S.skip}>{index < slides.length - 1 ? 'Skip' : ' '}</Text>
          </Pressable>
        </View>

        <Animated.ScrollView
          horizontal
          pagingEnabled
          ref={scrollRef}
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          onMomentumScrollEnd={onMomentumEnd}
          scrollEventThrottle={16}
          contentContainerStyle={{ alignItems: 'center' }}
        >
          {slides.map((sl, i) => (
            <Slide key={sl.key} title={sl.title} width={width} />
          ))}
        </Animated.ScrollView>

        {/* Pagination dots */}
        <View style={S.dotsRow}>
          {slides.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            const scale = scrollX.interpolate({
              inputRange,
              outputRange: [1, 1.2, 1],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View key={i} style={[S.dot, { opacity, transform: [{ scale }] }]} />
            );
          })}
        </View>

        {/* CTA */}
        <View style={S.ctaWrap}>
          {index < slides.length - 1 ? (
            <PrimaryButton title="Next" onPress={goNext} />
          ) : (
            <PrimaryButton title={t('onboarding.start')} onPress={handleStart} />
          )}
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

function Slide({ title, width }) {
  return (
    <View style={[S.slide, { width }]}>
      <Text style={S.title}>{title}</Text>
      <Text style={S.body}>
        {/* İstersen alt metinleri i18n'e ekleyelim; şimdilik kısa bir açıklama */}
        {Platform.select({
          ios: 'Serbest dalış odak ve ritimle başlar.',
          android: 'Serbest dalış odak ve ritimle başlar.'
        })}
      </Text>
    </View>
  );
}

const S = StyleSheet.create({
  topBar: { paddingHorizontal: s(16), paddingTop: s(8), alignItems: 'flex-end' },
  skip: { color: 'rgba(255,255,255,0.85)', fontSize: ms(13) },

  slide: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: s(24) },
  title: { color: 'white', fontSize: ms(28), fontWeight: '900', marginBottom: s(8), letterSpacing: 0.3, textAlign: 'center' },
  body: { color: 'rgba(255,255,255,0.9)', fontSize: ms(13), lineHeight: ms(20), textAlign: 'center' },

  dotsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: s(6), marginBottom: s(12) },
  dot: { width: s(8), height: s(8), borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.95)' },

  ctaWrap: { paddingHorizontal: s(20), paddingBottom: s(20) },
});
