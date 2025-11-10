// components/GradientBackground.js
import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import colors from '../theme/colors';

/**
 * Props
 * - variant?: 'ocean' | 'sunset' | 'reef' | 'abyss'
 * - withScroll?: boolean                // çocukları ScrollView ile sarmala
 * - contentContainerStyle?: StyleProp   // ScrollView/VBox içeriği paddingle
 * - edges?: Array< 'top' | 'bottom' | 'left' | 'right' >
 * - statusBarStyle?: 'light' | 'dark'
 * - style?: dış container stili
 */
export default function GradientBackground({
  children,
  variant = 'ocean',
  withScroll = false,
  contentContainerStyle,
  edges = ['top', 'bottom'],
  statusBarStyle = 'light',
  style,
}) {
  // mount'ta hafif fade-in
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, [fade]);

  const gradientColors = useMemo(() => {
    const palette = {
      ocean: [colors?.navy || '#0f1d2b', colors?.gradientEnd || '#1b6b93'],
      sunset: ['#0f2027', '#203a43', '#2c5364'],
      reef: ['#0b132b', '#1c2541', '#3a506b'],
      abyss: ['#020024', '#090979', '#00d4ff'],
    };
    return palette[variant] || palette.ocean;
  }, [variant]);

  const Content = withScroll ? ScrollBox : VBox;

  return (
    <View style={[styles.root, style]}>
      {/* Arkaplan gradyan */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]} pointerEvents="none">
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Status bar rengi */}
      <StatusBar style={statusBarStyle} />

      {/* Güvenli alan + klavye kaçınma */}
      <SafeAreaView style={styles.flex} edges={edges}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Content contentContainerStyle={contentContainerStyle}>{children}</Content>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

/* ------------------------- İç düzen bileşenleri ------------------------- */
function VBox({ children, contentContainerStyle }) {
  return <View style={[styles.flex, contentContainerStyle]}>{children}</View>;
}

function ScrollBox({ children, contentContainerStyle }) {
  return (
    <ScrollView
      contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

/* --------------------------------- Stiller -------------------------------- */
const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    paddingBottom: 24,
    // ekranlar kendi padding'ini zaten veriyor; burayı genelde boş bırakıyoruz
  },
});
