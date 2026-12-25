import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import { MediaImage } from '@/components/ui/media';
import {
  Action,
  Copy,
  Glass,
  IconTile,
  Pill,
  PressableText,
  Progress,
  Row,
  SectionTitle,
} from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { JobSteps, ProjectSummary, WorkflowNotice } from '@/components/ui/workflow';
import type { Step } from '@/components/ui/workflow';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/config/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';

const analysisSteps: Step[] = [
  { label: 'Extract audio', status: 'complete' },
  { label: 'Transcribe speech', status: 'active' },
  { label: 'Detect retakes & pauses', status: 'waiting' },
  { label: 'Build preview', status: 'waiting' },
];

export function AnalysisScreen() {
  const router = useRouter();
  const { state } = useLocalSearchParams<{ state?: string }>();
  const reference = useDesignReference();
  const { active } = useProjects();
  const project = reference ? referenceProject : active;
  const interrupted = !reference || state === 'interrupted';
  const params = reference ? { reference: 'v3' } : {};

  if (interrupted)
    return (
      <Screen
        footer={
          <>
            <Action
              label="Retry analysis"
              onPress={() =>
                reference
                  ? router.replace({ pathname: '/analysis', params })
                  : Alert.alert(
                      'Analysis unavailable',
                      'AI processing is not connected in this version. Your clips are still available in your project.',
                    )
              }
            />
            <View style={styles.dismiss}>
              <PressableText
                label="Back to project"
                color={colors.secondary}
                onPress={() => router.dismissTo({ pathname: '/clip-order', params })}
              />
            </View>
          </>
        }
      >
        <ScreenHeader title="Analysis paused" subtitle={project?.name} />
        <Glass style={styles.error}>
          <IconTile
            icon="info"
            size={82}
            color={colors.error}
            background={colors.errorSurface}
            iconSize={52}
          />
          <Copy variant="heading" style={styles.errorTitle}>
            Couldn’t finish analysis
          </Copy>
          <Copy variant="small" color={colors.secondary} style={styles.center}>
            {reference
              ? 'Check your internet connection and try again.'
              : 'AI analysis is unavailable in this version.'}
          </Copy>
        </Glass>
        <View style={styles.stack}>
          <ProjectSummary
            title={project?.name ?? 'Your project'}
            subtitle={`${project?.clips.length ?? 0} clips · ${durationLabel(projectDuration(project?.clips ?? []))}`}
            media={reference ? designAssets.creatorWide : undefined}
          >
            <Pill label="Draft preserved" mood="success" />
          </ProjectSummary>
          <WorkflowNotice title="Your footage is safe">
            Your original clips and edit settings remain in this project. You can retry the analysis
            when you’re ready.
          </WorkflowNotice>
        </View>
      </Screen>
    );

  return (
    <Screen
      footer={
        <>
          <Action
            label="Keep editing later"
            onPress={() => router.dismissTo({ pathname: '/studio', params })}
          />
          <View style={styles.dismiss}>
            <PressableText
              label="Cancel analysis"
              color={colors.secondary}
              onPress={() => router.dismissTo({ pathname: '/clip-order', params })}
            />
          </View>
        </>
      }
    >
      <ScreenHeader title="Analyzing" subtitle={project?.name} />
      <Glass style={styles.preview}>
        <MediaImage source={designAssets.creatorPortrait} style={styles.portrait}>
          <View style={styles.scanLine} />
          <Pill label="•  Transcribing" mood="neutral" style={styles.scanLabel} />
        </MediaImage>
      </Glass>
      <Row style={styles.progressTitle}>
        <Copy variant="heading">Finding your best takes</Copy>
        <Copy color={colors.primary} style={styles.percent}>
          64%
        </Copy>
      </Row>
      <Progress value={64} height={7} />
      <Copy variant="small" color={colors.secondary} style={styles.progressDetail}>
        Step 2 of 4 · Transcribing audio
      </Copy>
      <SectionTitle>Analysis steps</SectionTitle>
      <JobSteps steps={analysisSteps} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    aspectRatio: 1.52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
  portrait: { aspectRatio: 0.8, height: '89%' },
  scanLine: {
    position: 'absolute',
    top: '40%',
    width: '100%',
    height: 2,
    backgroundColor: colors.primaryLight,
  },
  scanLabel: {
    position: 'absolute',
    bottom: 4,
    alignSelf: 'center',
    width: '82%',
    backgroundColor: colors.white,
  },
  progressTitle: { justifyContent: 'space-between', marginBottom: space.md },
  percent: { fontFamily: fonts.displayExtra, fontSize: 29, lineHeight: 35 },
  progressDetail: { marginTop: space.md, marginBottom: space.lg },
  error: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    padding: space.gutter,
    borderRadius: radius.panel,
  },
  errorTitle: { fontSize: 24, lineHeight: 28, textAlign: 'center' },
  center: { textAlign: 'center' },
  stack: { gap: space.md, marginTop: space.md },
  dismiss: { alignItems: 'center', paddingVertical: space.xs },
});
