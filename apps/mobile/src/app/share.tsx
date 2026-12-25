import { useRouter } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconTile } from '@/components/ui/icon-tile';
import { Pill } from '@/components/ui/pill';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { COLORS } from '@/constants/design-tokens';

export default function ShareScreen() {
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
        subtitle={reference ? REFERENCE_PROJECT.name : undefined}
        trailing={
          <Pressable accessibilityRole="button" onPress={finish}>
            <Glass className="px-4 py-2 rounded-surface">
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      {reference ? (
        <>
          <Glass className="aspect-[1.18] items-center justify-center mb-3 rounded-panel">
            <MediaImage
              className="h-[90%] w-[53%] rounded-surface"
              source={DESIGN_ASSETS.creatorPortrait}
            >
              <Pill
                className="absolute bottom-3 self-center"
                label="Ready to share"
                mood="success"
                icon="check"
              />
            </MediaImage>
          </Glass>
          <Glass className="flex-row items-center gap-3 min-h-[78px] p-3 mb-3 rounded-panel">
            <IconTile icon="film" size={44} />
            <View className="flex-1 gap-[3px]">
              <Copy variant="label">How AI works.mp4</Copy>
              <Copy className="text-secondary" variant="small">
                1080p · 30 fps · 01:43
              </Copy>
            </View>
            <Icon name="check" color={COLORS.success} size={23} />
          </Glass>
          <Pressable accessibilityRole="button" onPress={unavailable}>
            <Glass className="flex-row items-center gap-3 min-h-[78px] p-3 mb-3 rounded-panel min-h-22">
              <IconTile icon="share" size={56} />
              <View className="flex-1 gap-[3px]">
                <Copy variant="section">Share MP4</Copy>
                <Copy className="text-secondary" variant="small">
                  Choose an app or nearby device
                </Copy>
              </View>
              <Icon name="chevronRight" />
            </Glass>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={unavailable}>
            <Glass className="flex-row items-center gap-3 min-h-[78px] p-3 mb-3 rounded-panel min-h-22">
              <IconTile icon="download" size={56} />
              <View className="flex-1 gap-[3px]">
                <Copy variant="section">Save a copy</Copy>
                <Copy className="text-secondary" variant="small">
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
