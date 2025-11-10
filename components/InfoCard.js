// components/InfoCard.js
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../theme/colors';

/**
 * Props
 * - title: string | ReactNode
 * - subtitle?: string | ReactNode
 * - left?: ReactNode          // sol ikon/thumbnail alanı
 * - right?: ReactNode         // sağ aksesuvar (badge, değer, switch...)
 * - onPress?: () => void      // verilirse kart tıklanabilir olur
 * - disabled?: boolean
 * - loading?: boolean         // skeleton/yükleme
 * - showChevron?: boolean     // onPress varsa sağa ">" chevron göster
 * - size?: 'sm' | 'md' | 'lg'
 * - variant?: 'glass' | 'solid' | 'outline' | 'gradient'
 * - gradientColors?: [string,string] // variant=gradient için
 * - titleLines?: number       // varsayılan 1
 * - subtitleLines?: number    // varsayılan 2
 * - testID?: string
 */
export default function InfoCard({
  title,
  subtitle,
  left,
  right,
  onPress,
  disabled = false,
  loading = false,
  showChevron = false,
  size = 'md',
  variant = 'glass',
  gradientColors = [colors?.gradientStart || '#4e7cff', colors?.gradientEnd || '#6ad0ff'],
  titleLines = 1,
  subtitleLines = 2,
  testID,
  style,
  contentStyle,
  titleStyle,
  subtitleStyle,
}) {
  const pressable = typeof onPress === 'function' && !disabled;

  const SZ = useMemo(() => {
    switch (size) {
      case 'sm': return { pad: 12, gap: 10, title: 15, sub: 12, left: 28, radius: 14 };
      case 'lg': return { pad: 18, gap: 12, title: 18, sub: 14, left: 40, radius: 18 };
      default:   return { pad: 16, gap: 10, title: 16, sub: 13, left: 34, radius: 16 };
    }
  }, [size]);

  const containerBase = [
    styles.container,
    { borderRadius: SZ.radius },
    stylesByVariant(variant, SZ.radius),
    style,
  ];

  const contentBase = [
    styles.row,
    { padding: SZ.pad, gap: SZ.gap },
    contentStyle,
  ];

  const Body = (
    <>
      {/* Sol ikon/thumbnail alanı (opsiyonel) */}
      {left ? <View style={[styles.left, { width: SZ.left, height: SZ.left }]}>{left}</View> : null}

      <View style={styles.center}>
        {loading ? (
          // Skeleton (title + subtitle)
          <View style={{ gap: 8 }}>
            <View style={[styles.skel, { width: '60%' }]} />
            <View style={[styles.skel, { width: '90%', height: 10 }]} />
            <View style={[styles.skel, { width: '70%', height: 10 }]} />
          </View>
        ) : (
          <>
            {typeof title === 'string' ? (
              <Text
                style={[styles.title, { fontSize: SZ.title }, titleStyle]}
                numberOfLines={titleLines}
                ellipsizeMode="tail"
              >
                {title}
              </Text>
            ) : (
              title
            )}

            {!!subtitle &&
              (typeof subtitle === 'string' ? (
                <Text
                  style={[styles.subtitle, { fontSize: SZ.sub }, subtitleStyle]}
                  numberOfLines={subtitleLines}
                  ellipsizeMode="tail"
                >
                  {subtitle}
                </Text>
              ) : (
                subtitle
              ))}
          </>
        )}
      </View>

      {/* Sağ aksesuar alanı */}
      <View style={styles.right}>
        {loading ? <ActivityIndicator color="#fff" /> : right}
        {showChevron && !right ? <Text style={styles.chevron}>›</Text> : null}
      </View>
    </>
  );

  // Variant=gradient ise LinearGradient, diğerlerinde View
  const InnerBg =
    variant === 'gradient' ? (
      <LinearGradient colors={gradientColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: SZ.radius }}>
        <View style={contentBase}>{Body}</View>
      </LinearGradient>
    ) : (
      <View style={contentBase}>{Body}</View>
    );

  if (pressable) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityState={{ disabled, busy: loading }}
        disabled={disabled}
        onPress={onPress}
        android_ripple={{ color: 'rgba(255,255,255,0.08)' }}
        style={({ pressed }) => [
          containerBase,
          pressed && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        {InnerBg}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={[containerBase, disabled && styles.disabled]}>
      {InnerBg}
    </View>
  );
}

/* --------------------------- Styles & helpers --------------------------- */

function stylesByVariant(variant, radius) {
  switch (variant) {
    case 'solid':
      return {
        backgroundColor: 'rgba(255,255,255,0.16)',
        borderRadius: radius,
      };
    case 'outline':
      return {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.22)',
        borderRadius: radius,
      };
    case 'gradient':
      // dış kap yekpare şeffaf kalır; içte gradient veriyoruz
      return {
        backgroundColor: 'transparent',
        borderRadius: radius,
        overflow: 'hidden',
        // hafif gölge
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
        elevation: 4,
      };
    case 'glass':
    default:
      return {
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderColor: 'rgba(255,255,255,0.14)',
        borderWidth: Platform.select({ ios: 0.5, android: 0.4 }),
        borderRadius: radius,
      };
  }
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  left: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  center: { flex: 1, minWidth: 0 }, // text truncation için
  right: {
    marginLeft: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 20,
    flexDirection: 'row',
    gap: 6,
  },
  title: { color: 'white', fontWeight: '800', letterSpacing: 0.2 },
  subtitle: { color: 'rgba(255,255,255,0.9)', marginTop: 4, lineHeight: 18 },
  chevron: { color: 'rgba(255,255,255,0.9)', fontSize: 22, marginLeft: 6, marginRight: -2 },
  pressed: { transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.6 },
  skel: {
    height: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
