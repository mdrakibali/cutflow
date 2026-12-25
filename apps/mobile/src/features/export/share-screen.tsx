import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, IconTile, Pill } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { WorkflowNotice } from '@/components/ui/workflow';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';

export function ShareScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const finish = () =>
    router.dismissTo({ pathname: '/studio', params: reference ? { reference: 'v3' } : {} });
  const unavailable = () =>
    Alert.alert('No exported video', 'Share options are available after rendering a video.');
  return (
    <Screen footer={<Action label="Back to projects" onPress={finish} />}>
      <ScreenHeader
        title="Share video"
        subtitle={reference ? referenceProject.name : undefined}
        trailing={
          <Pressable accessibilityRole="button" onPress={finish}>
            <Glass style={styles.done}>
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      {reference ? (
        <>
          <Glass style={styles.preview}>
            <MediaImage source={designAssets.creatorPortrait} style={styles.portrait}>
              <Pill label="Ready to share" mood="success" icon="check" style={styles.ready} />
            </MediaImage>
          </Glass>
          <Glass style={styles.row}>
            <IconTile icon="film" size={44} />
            <View style={styles.fill}>
              <Copy variant="label">How AI works.mp4</Copy>
              <Copy variant="small" color={colors.secondary}>
                1080p · 30 fps · 01:43
              </Copy>
            </View>
            <Icon name="check" color={colors.success} size={23} />
          </Glass>
          <Pressable accessibilityRole="button" onPress={unavailable}>
            <Glass style={[styles.row, styles.action]}>
              <IconTile icon="share" size={56} />
              <View style={styles.fill}>
                <Copy variant="section">Share MP4</Copy>
                <Copy variant="small" color={colors.secondary}>
                  Choose an app or nearby device
                </Copy>
              </View>
              <Icon name="chevronRight" />
            </Glass>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={unavailable}>
            <Glass style={[styles.row, styles.action]}>
              <IconTile icon="download" size={56} />
              <View style={styles.fill}>
                <Copy variant="section">Save a copy</Copy>
                <Copy variant="small" color={colors.secondary}>
                  Keep a copy on your device
                </Copy>
              </View>
              <Icon name="chevronRight" />
            </Glass>
          </Pressable>
        </>
      ) : (
        <WorkflowNotice title="No exported video">
          Share options are available after rendering a video.
        </WorkflowNotice>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  done: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.md },
  preview: {
    aspectRatio: 1.18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
    borderRadius: radius.panel,
  },
  portrait: { height: '90%', width: '53%', borderRadius: radius.md },
  ready: { position: 'absolute', bottom: space.md, alignSelf: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 78,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.panel,
  },
  action: { minHeight: 88 },
  fill: { flex: 1, gap: 3 },
});
