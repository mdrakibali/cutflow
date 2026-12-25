import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, TextProps, TextStyle, ViewStyle } from 'react-native';

import { colors, fonts, gradients, radius, shadows, space } from '@/config/design-tokens';

import { Icon } from './icon';
import type { IconName } from './icon';

const textStyles = StyleSheet.create({
  hero: { fontFamily: fonts.displayExtra, fontSize: 38, lineHeight: 43 },
  title: { fontFamily: fonts.displayBold, fontSize: 27, lineHeight: 32 },
  heading: { fontFamily: fonts.displayBold, fontSize: 21, lineHeight: 25 },
  section: { fontFamily: fonts.displayBold, fontSize: 17, lineHeight: 22 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19 },
  small: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  caption: { fontFamily: fonts.medium, fontSize: 10, lineHeight: 14 },
  button: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
});

type Typography = keyof typeof textStyles;

export function Copy({
  variant = 'body',
  color = colors.text,
  style,
  ...props
}: TextProps & {
  variant?: Typography;
  color?: string;
}) {
  return <Text {...props} style={[styles.text, textStyles[variant], { color }, style]} />;
}

export function Glass({
  children,
  style,
  frosted = false,
  blurTarget,
  raised = true,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  frosted?: boolean;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  raised?: boolean;
}) {
  return (
    <View style={[styles.glass, raised && styles.raised, style]}>
      {frosted && (Platform.OS === 'ios' || (Platform.OS === 'android' && blurTarget)) ? (
        <BlurView
          blurTarget={blurTarget}
          blurMethod={blurTarget ? 'dimezisBlurViewSdk31Plus' : 'none'}
          intensity={28}
          tint="light"
          style={styles.blur}
          pointerEvents="none"
        />
      ) : null}
      {children}
    </View>
  );
}

export function Action({
  label,
  onPress,
  icon,
  iconSize = 17,
  kind = 'primary',
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: IconName;
  iconSize?: number;
  kind?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = kind === 'primary';
  const textColor = primary ? colors.white : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        primary && styles.primary,
        kind === 'secondary' && styles.secondary,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      {primary ? (
        <LinearGradient
          colors={gradients.primary}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.buttonFill}
        />
      ) : null}
      {icon ? (
        <View style={styles.buttonContent}>
          <Icon name={icon} size={iconSize} color={textColor} />
        </View>
      ) : null}
      <Copy variant="button" color={textColor} style={styles.buttonLabel}>
        {label}
      </Copy>
    </Pressable>
  );
}

export function IconAction({
  icon,
  label,
  onPress,
  color = colors.text,
  boxed = true,
  size = 18,
  style,
  disabled = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  boxed?: boolean;
  size?: number;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={5}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconAction,
        boxed && styles.iconBox,
        (pressed || disabled) && styles.dimmed,
        style,
      ]}
    >
      <Icon name={icon} color={color} size={size} />
    </Pressable>
  );
}

export function IconTile({
  icon,
  size = 40,
  color = colors.primary,
  background = colors.lavender,
  iconSize,
}: {
  icon: IconName;
  size?: number;
  color?: string;
  background?: string;
  iconSize?: number;
}) {
  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, backgroundColor: background, borderRadius: size * 0.27 },
      ]}
    >
      <Icon name={icon} size={iconSize ?? size * 0.55} color={color} />
    </View>
  );
}

export function Pill({
  label,
  mood = 'brand',
  active,
  onPress,
  icon,
  style,
}: {
  label: string;
  mood?: 'brand' | 'neutral' | 'success' | 'error' | 'dark';
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const palette = {
    brand: [colors.lavender, colors.primary],
    neutral: [colors.glass, colors.secondary],
    success: [colors.successSurface, colors.success],
    error: [colors.errorSurface, colors.error],
    dark: ['rgba(35, 34, 56, 0.68)', colors.white],
  } as const;
  const [backgroundColor, textColor] = palette[mood];
  const content = (
    <>
      {icon ? <Icon name={icon} size={12} color={textColor} /> : null}
      <Copy variant="caption" color={textColor} style={styles.pillLabel}>
        {label}
      </Copy>
    </>
  );
  const sharedStyle = [
    styles.pill,
    { backgroundColor },
    active === true && styles.selectedPill,
    style,
  ];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [...sharedStyle, pressed && styles.dimmed]}
    >
      {content}
    </Pressable>
  ) : (
    <View style={sharedStyle}>{content}</View>
  );
}

export function Toggle({
  value,
  onChange,
  label,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value}
      hitSlop={8}
      onPress={() => onChange(!value)}
      style={[styles.switchTrack, value && styles.switchOn]}
    >
      <View style={styles.switchThumb} />
    </Pressable>
  );
}

export function Progress({
  value,
  height = 6,
  style,
}: {
  value: number;
  height?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const percent = Math.max(0, Math.min(value, 100));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ now: percent, min: 0, max: 100 }}
      style={[styles.progress, { height }, style]}
    >
      <LinearGradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.progressFill, { width: `${percent}%` }]}
      />
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export function SectionTitle({
  children,
  detail,
  style,
}: {
  children: ReactNode;
  detail?: ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Row style={styles.sectionTitle}>
      <Copy variant="section" accessibilityRole="header" style={style}>
        {children}
      </Copy>
      {detail}
    </Row>
  );
}

export function PressableText({
  label,
  onPress,
  color = colors.primary,
}: {
  label: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => pressed && styles.dimmed}
    >
      <Copy variant="label" color={color}>
        {label}
      </Copy>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  text: { includeFontPadding: false },
  glass: {
    backgroundColor: colors.glass,
    borderColor: colors.glassEdge,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  raised: { boxShadow: shadows.glass },
  blur: { ...StyleSheet.absoluteFill, borderRadius: radius.card, overflow: 'hidden' },
  button: {
    minHeight: 54,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  primary: { backgroundColor: colors.primary, boxShadow: shadows.primary },
  buttonFill: { ...StyleSheet.absoluteFill, borderRadius: radius.control },
  secondary: {
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassEdge,
    boxShadow: shadows.glass,
  },
  buttonContent: { position: 'relative', zIndex: 1 },
  buttonLabel: { flexShrink: 1, textAlign: 'center', position: 'relative', zIndex: 1 },
  switchTrack: {
    width: 44,
    height: 25,
    padding: 3,
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  switchOn: { alignItems: 'flex-end', backgroundColor: colors.primary },
  switchThumb: { width: 19, height: 19, borderRadius: radius.pill, backgroundColor: colors.white },
  dimmed: { opacity: 0.55 },
  iconAction: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBox: {
    backgroundColor: colors.glass,
    borderColor: colors.glassEdge,
    borderWidth: 1,
    boxShadow: shadows.glass,
  },
  tile: { alignItems: 'center', justifyContent: 'center' },
  pill: {
    minHeight: 26,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pillLabel: { fontFamily: fonts.semibold, fontSize: 11 },
  selectedPill: { borderWidth: 1, borderColor: colors.primary },
  progress: { backgroundColor: colors.line, overflow: 'hidden', borderRadius: radius.pill },
  progressFill: { height: '100%', borderRadius: radius.pill },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sectionTitle: { justifyContent: 'space-between', marginBottom: space.xs },
});
