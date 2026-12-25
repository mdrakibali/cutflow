import { filters } from '@/features/media/constants/media-filters';
import { useGallery } from '@/features/media/hooks/use-gallery';
import { galleryThumbnail } from '@/features/media/utils/gallery-thumbnail';
import { classes } from '@/utils/classes';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { designAssets } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { colors, radius, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';
import type { Clip } from '@/types/project';

export function GalleryScreen() {
  const { reference, filter, setFilter, selected, selectedClips, visible, picking, chooseFromDevice, addClips, toggle, clear } = useGallery();
  const videoOnly = selectedClips.every((clip) => clip.kind !== 'image');
  const count = selected.length;
  const itemLabel = videoOnly ? 'video' : 'item';
  return (
    <Screen
      footer={
        <Action
          label={count ? `Add ${count} ${itemLabel}${count === 1 ? '' : 's'}` : 'Add videos'}
          disabled={!count}
          onPress={addClips}
        />
      }
    >
      <ScreenHeader
        title="Import media"
        subtitle="Recents"
        trailing={
          <Pressable
            accessibilityRole="button"
            onPress={() => void chooseFromDevice()}
            disabled={picking}
          >
            <Glass className="px-3 py-2 rounded-surface" >
              <Copy variant="small">Albums</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Row className="gap-[6px] mb-3" >
        {filters.map((item) => (
          <Pressable className={classes('flex-1 min-h-10 items-center justify-center rounded-surface bg-white', item === filter && 'bg-primary')}
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === filter }}
            onPress={() => setFilter(item)}
            
          >
            <Copy className={classes(item === filter ? 'text-white' : 'text-secondary')} variant="label" >
              {item}
            </Copy>
          </Pressable>
        ))}
      </Row>
      {visible.length ? (
        <View className="flex-row flex-wrap gap-x-[2%] gap-y-[9px] mb-3" >
          {visible.map((clip) => {
            const number = selected.indexOf(clip.id) + 1;
            return (
              <Pressable className="w-[32%]"
                key={clip.id}
                accessibilityRole="checkbox"
                accessibilityLabel={clip.name}
                aria-checked={number > 0}
                onPress={() => toggle(clip.id)}
                
              >
                <MediaImage className={classes('aspect-[1.06] rounded-surface border-transparent border-2', !!number && 'border-primary')}
                  source={galleryThumbnail(clip, reference)}
                  
                >
                  <View className={classes('absolute top-[5px] right-[5px] w-6 h-6 rounded-pill items-center justify-center bg-white', !!number && 'bg-primary')} >
                    <Copy className={classes(number ? 'text-white' : 'text-secondary')} variant="caption" >
                      {number || '○'}
                    </Copy>
                  </View>
                  {clip.kind === 'video' ? (
                    <View className="absolute left-[5px] bottom-[3px] rounded-pill bg-white px-[5px] py-[2px]" >
                      <Copy variant="caption">{durationLabel(clip.duration)}</Copy>
                    </View>
                  ) : null}
                </MediaImage>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Glass className="gap-3 min-h-[230px] items-center justify-center p-5 mb-4" >
          <Copy variant="heading">Choose from your library</Copy>
          <Copy className="text-secondary text-center"  >
            Select the files you want to add to this project.
          </Copy>
          <Action
            label="Open albums"
            kind="secondary"
            disabled={picking}
            onPress={() => void chooseFromDevice()}
          />
        </Glass>
      )}
      <SectionTitle className="text-[14px]"
        
        detail={
          <Copy className="text-secondary" variant="small" >
            {durationLabel(projectDuration(selectedClips))} total
          </Copy>
        }
      >
        Selected ({count})
      </SectionTitle>
      <ScrollView className="grow-0"
        horizontal
        showsHorizontalScrollIndicator={false}
        
        contentContainerClassName="gap-2 items-center"
      >
        {selectedClips.map((clip) => (
          <Pressable
            key={clip.id}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${clip.name}`}
            onPress={() => toggle(clip.id)}
          >
            <MediaImage className="w-17 h-17" source={galleryThumbnail(clip, reference)}  />
          </Pressable>
        ))}
        {reference && count ? (
          <IconAction className="bg-divider rounded-pill"
            icon="more"
            label="Manage selected clips"
            onPress={clear}
            
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}


