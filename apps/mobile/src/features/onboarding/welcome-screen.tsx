import { useRouter } from 'expo-router';
import { useRef } from 'react';
import type { ComponentRef } from 'react';
import { View } from 'react-native';

import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconTile } from '@/components/ui/icon-tile';
import { Pill } from '@/components/ui/pill';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { Wordmark } from '@/components/ui/wordmark';
import { designAssets } from '@/config/design-assets';
import { colors, radius, space } from '@/constants/design-tokens';
import { useProjects } from '@/stores/project-store';

const thumbnails = [
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.deskBRoll,
  designAssets.deskBRoll,
];

export function WelcomeScreen() {
  const router = useRouter();
  const portrait = useRef<ComponentRef<typeof View>>(null);
  const { completeWelcome } = useProjects();
  function enterStudio() {
    completeWelcome();
    router.replace('/studio');
  }
  return (
    <Screen footer={<Action label="Get started" onPress={enterStudio} />}>
      <Row className="justify-between min-h-11 mb-4" >
        <Wordmark />
        <PressableText className="text-secondary" label="Skip" onPress={enterStudio}  />
      </Row>
      <Glass className="aspect-[1.12] justify-between items-center p-4" >
        <MediaImage className="w-[50%] h-[79%] rounded-control"
          source={designAssets.creatorPortrait}
          
          blurTarget={portrait}
        />
        <Glass className="absolute flex-row items-center gap-2 min-w-[48%] p-2 rounded-surface top-[8%] left-[6px]" frosted blurTarget={portrait} >
          <IconTile icon="scissors" size={32} />
          <View>
            <Copy variant="small">Remove retakes</Copy>
            <Copy className="text-success" variant="caption" >
              20s saved
            </Copy>
          </View>
        </Glass>
        <Glass className="absolute flex-row items-center gap-2 min-w-[48%] p-2 rounded-surface bottom-[29%] right-[6px]" frosted blurTarget={portrait} >
          <IconTile icon="film" size={30} />
          <View>
            <Copy variant="small">Auto captions</Copy>
            <Copy className="text-secondary" variant="caption" >
              Ready to edit
            </Copy>
          </View>
        </Glass>
        <Row className="w-full gap-[3px] px-[5px]" >
          {thumbnails.map((source, index) => (
            <MediaImage className="flex-1 aspect-[1.16] rounded-[5px]" key={index} source={source}  />
          ))}
        </Row>
      </Glass>
      <View className="mt-3 gap-3" >
        <Copy variant="hero" accessibilityRole="header">
          {'Create more.\nEdit less.'}
        </Copy>
        <Copy className="text-secondary text-[15px] leading-[20px]"  >
          Turn raw footage into polished videos with smart cuts, captions and a timeline you
          control.
        </Copy>
        <Row className="gap-[5px] flex-wrap mt-1" >
          <Pill label="Smart cuts" />
          <Pill label="Auto captions" />
          <Pill label="Local export" />
        </Row>
      </View>
    </Screen>
  );
}


