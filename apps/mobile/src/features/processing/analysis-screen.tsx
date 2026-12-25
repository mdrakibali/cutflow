import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, View } from 'react-native';

import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconTile } from '@/components/ui/icon-tile';
import { Pill } from '@/components/ui/pill';
import { PressableText } from '@/components/ui/pressable-text';
import { Progress } from '@/components/ui/progress';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { JobSteps } from '@/components/ui/job-steps';
import { ProjectSummary } from '@/components/ui/project-summary';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import type { Step } from '@/types/ui';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/constants/design-tokens';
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
            <View className="items-center py-[6px]" >
              <PressableText className="text-secondary"
                label="Back to project"
                
                onPress={() => router.dismissTo({ pathname: '/clip-order', params })}
              />
            </View>
          </>
        }
      >
        <ScreenHeader title="Analysis paused" subtitle={project?.name} />
        <Glass className="min-h-60 items-center justify-center gap-3 p-5 rounded-panel" >
          <IconTile
            icon="info"
            size={82}
            color={colors.error}
            background={colors.errorSurface}
            iconSize={52}
          />
          <Copy className="text-[24px] leading-[28px] text-center" variant="heading" >
            Couldn’t finish analysis
          </Copy>
          <Copy className="text-secondary text-center" variant="small"  >
            {reference
              ? 'Check your internet connection and try again.'
              : 'AI analysis is unavailable in this version.'}
          </Copy>
        </Glass>
        <View className="gap-3 mt-3" >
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
          <View className="items-center py-[6px]" >
            <PressableText className="text-secondary"
              label="Cancel analysis"
              
              onPress={() => router.dismissTo({ pathname: '/clip-order', params })}
            />
          </View>
        </>
      }
    >
      <ScreenHeader title="Analyzing" subtitle={project?.name} />
      <Glass className="aspect-[1.52] items-center justify-center mb-4" >
        <MediaImage className="aspect-[0.8] h-[89%]" source={designAssets.creatorPortrait} >
          <View className="absolute top-[40%] w-full h-[2px] bg-primary-light"  />
          <Pill className="absolute bottom-1 self-center w-[82%] bg-white" label="•  Transcribing" mood="neutral"  />
        </MediaImage>
      </Glass>
      <Row className="justify-between mb-3" >
        <Copy variant="heading">Finding your best takes</Copy>
        <Copy className="text-primary font-wordmark text-[29px] leading-[35px]"  >
          64%
        </Copy>
      </Row>
      <Progress value={64} height={7} />
      <Copy className="text-secondary mt-3 mb-4" variant="small"  >
        Step 2 of 4 · Transcribing audio
      </Copy>
      <SectionTitle>Analysis steps</SectionTitle>
      <JobSteps steps={analysisSteps} />
    </Screen>
  );
}


