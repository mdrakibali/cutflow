import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Pill } from '@/components/ui/pill';
import { Progress } from '@/components/ui/progress';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { JobSteps } from '@/components/ui/job-steps';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import type { Step } from '@/types/ui';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/constants/design-tokens';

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
        <Glass className="aspect-[1.06] items-center justify-center rounded-panel" >
          <MediaImage className="w-[61%] h-[92%] rounded-surface" source={designAssets.creatorPortrait}  />
          <View className="absolute bottom-[8%] bg-primary w-[63px] h-[63px] rounded-pill items-center justify-center" >
            <Icon name="check" color={colors.white} size={31} />
          </View>
        </Glass>
        <View className="items-center gap-1 py-3" >
          <Copy variant="title">Ready to share.</Copy>
          <Copy className="text-secondary" variant="label" >
            Video saved to your gallery
          </Copy>
          <Pill className="bg-divider mt-[3px]" label="SAVED TO DEVICE" mood="neutral"  />
        </View>
        <Glass className="flex-row gap-3 p-3 items-center rounded-panel mb-3" >
          <View className="flex-1 gap-[2px]" >
            <Copy variant="label">How AI works.mp4</Copy>
            <Copy className="text-secondary" variant="caption" >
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
        <Pressable className="min-h-[54px] items-center justify-center rounded-control border border-error-edge bg-glass"
          accessibilityRole="button"
          onPress={() =>
            router.dismissTo({ pathname: '/export-settings', params: { reference: 'v3' } })
          }
          
        >
          <Copy className="text-error" variant="button" >
            Cancel rendering
          </Copy>
        </Pressable>
      }
    >
      <ScreenHeader title="Rendering video" subtitle={referenceProject.name} />
      <Glass className="aspect-[1.42] items-center justify-center mb-4 rounded-panel" >
        <MediaImage className="w-[45%] h-[90%] rounded-surface" source={designAssets.creatorPortrait} >
          <Pill className="absolute bottom-[5px] left-[5px] right-[5px] rounded-[10px] bg-glass" label="Encoding video"  />
        </MediaImage>
      </Glass>
      <Row className="justify-between mb-4" >
        <Copy variant="heading">Preparing your video</Copy>
        <Copy className="font-wordmark text-[29px] leading-[35px] text-primary"  >
          68%
        </Copy>
      </Row>
      <Progress value={68} height={7} />
      <Copy className="text-secondary my-3" variant="small"  >
        {mode} · {resolution} · {fileType}
      </Copy>
      <JobSteps steps={renderSteps} />
      <View className="mt-2" >
        <WorkflowNotice title="Keep Cutflow open while rendering">
          We will save your final video when it is ready.
        </WorkflowNotice>
      </View>
    </Screen>
  );
}


