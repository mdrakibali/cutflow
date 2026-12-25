import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, Pill, Progress, Row } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { JobSteps, WorkflowNotice } from '@/components/ui/workflow';
import type { Step } from '@/components/ui/workflow';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/config/design-tokens';

const renderSteps: Step[] = [
  { label: 'Compose edit', status: 'complete' },
  { label: 'Apply captions', status: 'complete' },
  { label: 'Encode video', status: 'active' },
  { label: 'Save to gallery', status: 'waiting', detail: 'Waiting' },
];

export function ExportStatusScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const {
    state,
    resolution = '1080p',
    fileType = 'MP4',
    mode = 'On-device',
  } = useLocalSearchParams<{
    state?: string;
    resolution?: string;
    fileType?: string;
    mode?: string;
  }>();
  const complete = reference && state === 'complete';

  if (!reference)
    return (
      <Screen
        footer={
          <Action
            label="Back to export settings"
            onPress={() => router.dismissTo('/export-settings')}
          />
        }
      >
        <ScreenHeader title="Export video" />
        <WorkflowNotice title="Rendering unavailable">
          Video rendering is not connected in this version.
        </WorkflowNotice>
      </Screen>
    );

  if (complete)
    return (
      <Screen
        footer={
          <Action
            label="Back to projects"
            onPress={() => router.dismissTo({ pathname: '/studio', params: { reference: 'v3' } })}
          />
        }
      >
        <ScreenHeader title="Export complete" />
        <Glass style={styles.completedPreview}>
          <MediaImage source={designAssets.creatorPortrait} style={styles.completedPortrait} />
          <View style={styles.check}>
            <Icon name="check" color={colors.white} size={31} />
          </View>
        </Glass>
        <View style={styles.completeCopy}>
          <Copy variant="title">Ready to share.</Copy>
          <Copy variant="label" color={colors.secondary}>
            Video saved to your gallery
          </Copy>
          <Pill label="SAVED TO DEVICE" mood="neutral" style={styles.savedPill} />
        </View>
        <Glass style={styles.file}>
          <View style={styles.fill}>
            <Copy variant="label">How AI works.mp4</Copy>
            <Copy variant="caption" color={colors.secondary}>
              1080p · 30 fps · 01:43
            </Copy>
          </View>
          <Icon name="check" color={colors.success} size={24} />
        </Glass>
        <Action
          label="Share video"
          icon="share"
          kind="secondary"
          onPress={() => router.push({ pathname: '/share', params: { reference: 'v3' } })}
        />
      </Screen>
    );

  return (
    <Screen
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.dismissTo({ pathname: '/export-settings', params: { reference: 'v3' } })
          }
          style={styles.cancel}
        >
          <Copy variant="button" color={colors.error}>
            Cancel rendering
          </Copy>
        </Pressable>
      }
    >
      <ScreenHeader title="Rendering video" subtitle={referenceProject.name} />
      <Glass style={styles.renderPreview}>
        <MediaImage source={designAssets.creatorPortrait} style={styles.renderPortrait}>
          <Pill label="Encoding video" style={styles.renderPill} />
        </MediaImage>
      </Glass>
      <Row style={styles.progressTitle}>
        <Copy variant="heading">Preparing your video</Copy>
        <Copy style={styles.percent} color={colors.primary}>
          68%
        </Copy>
      </Row>
      <Progress value={68} height={7} />
      <Copy variant="small" color={colors.secondary} style={styles.details}>
        {mode} · {resolution} · {fileType}
      </Copy>
      <JobSteps steps={renderSteps} />
      <View style={styles.notice}>
        <WorkflowNotice title="Keep Cutflow open while rendering">
          We will save your final video when it is ready.
        </WorkflowNotice>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  completedPreview: {
    aspectRatio: 1.06,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.panel,
  },
  completedPortrait: { width: '61%', height: '92%', borderRadius: radius.md },
  check: {
    position: 'absolute',
    bottom: '8%',
    backgroundColor: colors.primary,
    width: 63,
    height: 63,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeCopy: { alignItems: 'center', gap: 4, paddingVertical: space.md },
  savedPill: { backgroundColor: colors.line, marginTop: 3 },
  file: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.md,
    alignItems: 'center',
    borderRadius: radius.panel,
    marginBottom: space.md,
  },
  fill: { flex: 1, gap: 2 },
  renderPreview: {
    aspectRatio: 1.42,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
    borderRadius: radius.panel,
  },
  renderPortrait: { width: '45%', height: '90%', borderRadius: radius.md },
  renderPill: {
    position: 'absolute',
    bottom: 5,
    left: 5,
    right: 5,
    borderRadius: 10,
    backgroundColor: colors.glass,
  },
  progressTitle: { justifyContent: 'space-between', marginBottom: space.lg },
  percent: { fontFamily: fonts.displayExtra, fontSize: 29, lineHeight: 35 },
  details: { marginVertical: space.md },
  notice: { marginTop: space.sm },
  cancel: {
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: '#E8A8B3',
    backgroundColor: colors.glass,
  },
});
