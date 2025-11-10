// components/LevelTile.js
import React from 'react';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import { ms, s } from '../utils/responsive';

export default function LevelTile({
  label,
  subtitle,
  icon = 'timer',
  onPress,
  colorsOverride,
  style,
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.95 : 1 }, style]}
      android_ripple={{ color: 'rgba(255,255,255,0.06)' }}
    >
      <LinearGradient
        colors={colorsOverride || [colors.gradientStart, colors.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.tile}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>{label}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <Ionicons name={icon} size={ms(22)} color="#fff" />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: s(8),
    paddingVertical: ms(14),
    paddingHorizontal: ms(16),
    borderRadius: ms(16),
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: s(6),
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  label: { color: '#fff', fontSize: ms(16), fontWeight: '800' },
  subtitle: { color: 'rgba(255,255,255,0.9)', marginTop: s(4), fontSize: ms(12) },
});
