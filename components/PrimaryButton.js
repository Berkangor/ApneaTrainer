// components/PrimaryButton.js
import React, { useMemo } from 'react';
import { Pressable, Text, StyleSheet, View, ActivityIndicator, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../theme/colors';

let Haptics;
try {
  // opsiyonel: npx expo install expo-haptics
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Haptics = require('expo-haptics');
} catch { Haptics = null; }

export default function PrimaryButton({
  title,
  onPress,
  style,
  textStyle,
  leftIcon,
  rightIcon,
  disabled = false,
  loading = false,
  fullWidth = true,
  size = 'md',                   // 'sm' | 'md' | 'lg'
  haptics = false,               // basışta hafif titreşim
  gradientColors = [colors.gradientStart, colors.gradientEnd],
  testID,
  uppercase = false,
}) {
  const SZ = useMemo(() => {
    switch (size) {
      case 'sm': return { py: 10, px: 14, fs: 14, icon: 16 };
      case 'lg': return { py: 16, px: 22, fs: 17, icon: 20 };
      default:   return { py: 14, px: 18, fs: 16, icon: 18 };
    }
  }, [size]);

  const handlePress = async () => {
    if (disabled || loading) return;
    if (haptics && Haptics?.selectionAsync) {
      try { await Haptics.selectionAsync(); } catch {}
    }
    onPress?.();
  };

  const content = (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.btn,
        { paddingVertical: SZ.py, paddingHorizontal: SZ.px },
        fullWidth && { alignSelf: 'stretch' },
        (disabled || loading) && styles.btnDisabled,
      ]}
    >
      {/* Sol ikon */}
      {leftIcon ? <View style={[styles.icon, { width: SZ.icon, height: SZ.icon }]}>{leftIcon}</View> : <View style={{ width: leftIcon ? SZ.icon : 0 }} />}

      {/* Metin / Yükleniyor */}
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={[styles.txt, { fontSize: SZ.fs }, uppercase && { textTransform: 'uppercase' }, textStyle]}>
          {title}
        </Text>
      )}

      {/* Sağ ikon */}
      {rightIcon ? <View style={[styles.icon, { width: SZ.icon, height: SZ.icon }]}>{rightIcon}</View> : <View style={{ width: rightIcon ? SZ.icon : 0 }} />}
    </LinearGradient>
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={handlePress}
      android_ripple={Platform.OS === 'android' ? { color: 'rgba(255,255,255,0.12)' } : undefined}
      testID={testID}
      style={({ pressed }) => [
        fullWidth && { width: '100%' },
        styles.outer,
        pressed && !disabled && !loading && styles.pressed,
        style,
      ]}
      hitSlop={8}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { borderRadius: 16, overflow: 'hidden' },
  btn: {
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between', // ikonlu düzen
    // gölge
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  btnDisabled: { opacity: 0.6 },
  txt: { color: 'white', fontWeight: '700', textAlign: 'center', flex: 1 },
  icon: { alignItems: 'center', justifyContent: 'center', marginHorizontal: 6 },
});
