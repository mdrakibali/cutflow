import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconTile } from '@/components/ui/icon-tile';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { designAssets } from '@/constants/design-assets';
import { colors } from '@/constants/design-tokens';

export default function MediaPermissionScreen() {
  const router = useRouter();
  return (
    <Screen
      footer={
        <>
          <Action label="Continue to gallery" onPress={() => router.replace('/gallery')} />
          <View className="items-center py-3">
            <PressableText
              className="text-secondary"
              label="Not now"

              onPress={() => (router.canGoBack() ? router.back() : router.replace('/studio'))}
            />
          </View>
        </>
      }
    >
      <ScreenHeader title="Media access" />
      <Glass className="h-[218px] items-center justify-center mb-4">
        <MediaImage
          className="w-[28%] h-[55%] absolute rounded-surface left-[5%]"
          source={designAssets.creatorWide}
        />
        <MediaImage
          className="w-[28%] h-[55%] absolute rounded-surface right-[5%]"
          source={designAssets.deskBRoll}
        />
        <MediaImage
          className="w-[41%] h-[85%] rounded-control"
          source={designAssets.creatorPortrait}
        />
        <Glass className="absolute bottom-[14px] rounded-control">
          <IconTile icon="shield" size={52} background={colors.white} iconSize={36} />
        </Glass>
      </Glass>
      <Copy className="mb-3" variant="title" accessibilityRole="header">
        Your videos, your choice.
      </Copy>
      <Copy className="text-secondary mb-4">
        Allow Cutflow to select the videos you want to work with.
      </Copy>
      <Glass className="px-3 py-[6px]">
        <Row className="min-h-19 gap-3">
          <IconTile icon="gallery" size={39} />
          <View className="flex-1 gap-[3px]">
            <Copy variant="label">Choose from your library</Copy>
            <Copy className="text-secondary" variant="caption">
              Pick only the files needed for your project.
            </Copy>
          </View>
        </Row>
        <View className="h-[1px] bg-divider" />
        <Row className="min-h-19 gap-3">
          <IconTile icon="lock" size={39} />
          <View className="flex-1 gap-[3px]">
            <Copy variant="label">You stay in control</Copy>
            <Copy className="text-secondary" variant="caption">
              Change media permissions in device settings.
            </Copy>
          </View>
        </Row>
      </Glass>
    </Screen>
  );
}
