import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, gradients, radius, space } from '@/config/design-tokens';

import { Copy, IconAction, Row } from './primitives';

export function Screen({
  children,
  footer,
  scroll = true,
  style,
  keyboard = false,
}: {
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  keyboard?: boolean;
}) {
  const main = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.content, style]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, style]}>{children}</View>
  );
  return (
    <LinearGradient
      colors={gradients.screen}
      locations={gradients.screenStops}
      start={{ x: 0, y: 0.36 }}
      end={{ x: 1, y: 0.55 }}
      style={styles.screen}
    >
      <SafeAreaView style={styles.screen} testID="cutflow-screen-safe-area">
        <KeyboardAvoidingView
          style={styles.screen}
          behavior={keyboard && Platform.OS === 'ios' ? 'padding' : undefined}
          enabled={keyboard}
        >
          {main}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

export function Wordmark({ size = 26 }: { size?: number }) {
  return (
    <Copy
      color={colors.primary}
      accessibilityLabel="Cutflow"
      style={{ fontFamily: fonts.displayExtra, fontSize: size, lineHeight: Math.ceil(size * 1.2) }}
    >
      cutflow.
    </Copy>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  trailing,
  back = true,
  onBack,
}: {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  back?: boolean;
  onBack?: () => void;
}) {
  const router = useRouter();
  function goBack() {
    if (onBack) onBack();
    else if (router.canGoBack()) router.back();
    else router.replace('/studio');
  }
  return (
    <Row style={styles.header}>
      {back ? (
        <IconAction icon="back" label="Go back" size={25} onPress={goBack} style={styles.back} />
      ) : null}
      <View style={styles.headerText}>
        <Copy variant="heading" accessibilityRole="header" style={styles.headerTitle}>
          {title}
        </Copy>
        {subtitle ? (
          <Copy variant="small" color={colors.secondary} style={styles.headerSubtitle}>
            {subtitle}
          </Copy>
        ) : null}
      </View>
      {trailing}
    </Row>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: space.gutter,
    paddingTop: space.md,
    paddingBottom: space.lg,
  },
  footer: {
    paddingHorizontal: space.gutter,
    paddingTop: space.sm,
    paddingBottom: space.sm,
    gap: space.sm,
  },
  header: { minHeight: 46, gap: 10, marginBottom: space.lg },
  back: { width: 38, height: 38, borderRadius: radius.pill },
  headerTitle: { fontSize: 20, lineHeight: 24 },
  headerSubtitle: { fontSize: 11, lineHeight: 15 },
  headerText: { flex: 1, gap: 2 },
});
