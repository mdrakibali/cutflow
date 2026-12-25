import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, IconTile, PressableText, Row } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { colors, radius, space } from '@/config/design-tokens';

export function MediaPermissionScreen() {
  const router = useRouter();
  return (
    <Screen
      footer={
        <>
          <Action label="Continue to gallery" onPress={() => router.replace('/gallery')} />
          <View style={styles.dismiss}>
            <PressableText
              label="Not now"
              color={colors.secondary}
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/studio'))}
            />
          </View>
        </>
      }
    >
      <ScreenHeader title="Media access" />
      <Glass style={styles.art}>
        <MediaImage source={designAssets.creatorWide} style={[styles.side, styles.left]} />
        <MediaImage source={designAssets.deskBRoll} style={[styles.side, styles.right]} />
        <MediaImage source={designAssets.creatorPortrait} style={styles.middle} />
        <Glass style={styles.shield}>
          <IconTile icon="shield" size={52} background={colors.white} iconSize={36} />
        </Glass>
      </Glass>
      <Copy variant="title" accessibilityRole="header" style={styles.title}>
        Your videos, your choice.
      </Copy>
      <Copy color={colors.secondary} style={styles.body}>
        Allow Cutflow to select the videos you want to work with.
      </Copy>
      <Glass style={styles.details}>
        <Row style={styles.detail}>
          <IconTile icon="gallery" size={39} />
          <View style={styles.flex}>
            <Copy variant="label">Choose from your library</Copy>
            <Copy variant="caption" color={colors.secondary}>
              Pick only the files needed for your project.
            </Copy>
          </View>
        </Row>
        <View style={styles.divider} />
        <Row style={styles.detail}>
          <IconTile icon="lock" size={39} />
          <View style={styles.flex}>
            <Copy variant="label">You stay in control</Copy>
            <Copy variant="caption" color={colors.secondary}>
              Change media permissions in device settings.
            </Copy>
          </View>
        </Row>
      </Glass>
    </Screen>
  );
}

const styles = StyleSheet.create({
  art: { height: 218, alignItems: 'center', justifyContent: 'center', marginBottom: space.lg },
  side: { width: '28%', height: '55%', position: 'absolute', borderRadius: radius.md },
  left: { left: '5%' },
  right: { right: '5%' },
  middle: { width: '41%', height: '85%', borderRadius: radius.control },
  shield: { position: 'absolute', bottom: 14, borderRadius: radius.control },
  title: { marginBottom: space.md },
  body: { marginBottom: space.lg },
  details: { paddingHorizontal: space.md, paddingVertical: space.xs },
  detail: { minHeight: 76, gap: space.md },
  divider: { height: 1, backgroundColor: colors.line },
  flex: { flex: 1, gap: 3 },
  dismiss: { alignItems: 'center', paddingVertical: space.md },
});
