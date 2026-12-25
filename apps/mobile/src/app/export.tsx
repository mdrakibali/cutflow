import { RENDER_STEPS } from '@/features/export/data/reference-render';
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

import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { COLORS } from '@/constants/design-tokens';
import { buildExportFilename } from '@/utils/project-operations';
import type { ExportRouteParams } from '@/features/export/types/export-route-params';

export default function ExportStatusScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const {
    state,
    resolution = '1080p',
    fileType = 'MP4',
    frameRate,
    mode = 'On-device',
  } = useLocalSearchParams<ExportRouteParams>();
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
        <ScreenHeader title="Export video" backFallback="/export-settings" />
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
        <ScreenHeader
          title="Export complete"
          backFallback={{ pathname: '/studio', params: { reference: 'v3' } }}
        />
        <Glass className="aspect-[1.06] items-center justify-center rounded-panel">
          <MediaImage
            className="w-[61%] h-[92%] rounded-surface"
            source={DESIGN_ASSETS.creatorPortrait}
          />
          <View className="absolute bottom-[8%] bg-primary w-[63px] h-[63px] rounded-pill items-center justify-center">
            <Icon name="check" color={COLORS.white} size={31} />
          </View>
        </Glass>
        <View className="items-center gap-1 py-3">
          <Copy variant="title">Ready to share.</Copy>
          <Copy className="text-secondary" variant="label">
            Video saved to your gallery
          </Copy>
          <Pill className="bg-muted-surface mt-[3px]" label="SAVED TO DEVICE" mood="neutral" />
        </View>
        <Glass className="flex-row gap-3 p-3 items-center rounded-panel mb-3">
          <View className="flex-1 gap-[2px]">
            <Copy variant="label">{buildExportFilename(REFERENCE_PROJECT.name, fileType)}</Copy>
            <Copy className="text-secondary" variant="caption">
              {resolution} · {frameRate ?? '30 fps'} · 01:43
            </Copy>
          </View>
          <Icon name="check" color={COLORS.success} size={24} />
        </Glass>
        <Action
          label="Share video"
          icon="share"
          kind="secondary"
          onPress={() =>
            router.push({
              pathname: '/share',
              params: { reference: 'v3', resolution, fileType, frameRate },
            })
          }
        />
      </Screen>
    );

  return (
    <Screen
      footer={
        <Pressable
          className="min-h-[54px] items-center justify-center rounded-control border border-error-edge bg-glass"
          accessibilityRole="button"
          onPress={() =>
            router.dismissTo({ pathname: '/export-settings', params: { reference: 'v3' } })
          }
        >
          <Copy className="text-error" variant="button">
            Cancel rendering
          </Copy>
        </Pressable>
      }
    >
      <ScreenHeader
        title="Rendering video"
        subtitle={REFERENCE_PROJECT.name}
        backFallback={{ pathname: '/export-settings', params: { reference: 'v3' } }}
      />
      <Glass className="aspect-[1.42] items-center justify-center mb-4 rounded-panel">
        <MediaImage
          className="w-[45%] h-[90%] rounded-surface"
          source={DESIGN_ASSETS.creatorPortrait}
        >
          <Pill
            className="absolute bottom-[5px] left-[5px] right-[5px] rounded-[10px] bg-glass"
            label="Encoding video"
          />
        </MediaImage>
      </Glass>
      <Row className="justify-between mb-4">
        <Copy variant="heading">Preparing your video</Copy>
        <Copy className="font-wordmark text-[29px] leading-[35px] text-primary">68%</Copy>
      </Row>
      <Progress value={68} height={7} />
      <Copy className="text-secondary my-3" variant="small">
        {mode} · {resolution} · {fileType}
        {frameRate ? ` · ${frameRate}` : ''}
      </Copy>
      <JobSteps steps={RENDER_STEPS} />
      <View className="mt-2">
        <WorkflowNotice title="Keep Cutflow open while rendering">
          We will save your final video when it is ready.
        </WorkflowNotice>
      </View>
    </Screen>
  );
}
