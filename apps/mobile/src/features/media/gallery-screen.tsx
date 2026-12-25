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
import { designAssets } from '@/config/design-assets';
import { useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';
import type { Clip } from '@/stores/project-store';

const filters = ['Videos', 'Photos', 'All files'] as const;
type Filter = (typeof filters)[number];
const gallerySources = [
  designAssets.creatorPortrait,
  designAssets.creatorWide,
  designAssets.deskBRoll,
];
const durations = [102, 38, 21, 54, 13, 26, 70, 32, 47, 10, 9, 64];
const variants = [0, 1, 2, 1, 2, 0, 2, 0, 1, 2, 1, 0];
const referenceFootage = durations.map<Clip>((duration, index) => ({
  id: `design-clip-${index}`,
  name: `Clip ${index + 1}`,
  kind: 'video',
  duration: duration * 1000,
  role: 'Retake',
}));

function thumbnail(clip: Clip, reference: boolean): ImageSourcePropType | undefined {
  if (reference)
    return gallerySources[variants[referenceFootage.findIndex((item) => item.id === clip.id)] ?? 0];
  return clip.kind === 'image' && clip.uri ? { uri: clip.uri } : undefined;
}

export function GalleryScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const { active, createProject, updateProject } = useProjects();
  const [filter, setFilter] = useState<Filter>('Videos');
  const [footage, setFootage] = useState<Clip[]>(() => (reference ? referenceFootage : []));
  const [selected, setSelected] = useState<string[]>(() =>
    reference ? referenceFootage.slice(0, 3).map(({ id }) => id) : [],
  );
  const [picking, setPicking] = useState(false);
  const selectedClips = selected.flatMap((id) => footage.filter((clip) => clip.id === id));
  const visible = footage.filter(
    (clip) =>
      filter === 'All files' ||
      (filter === 'Photos' ? clip.kind === 'image' : clip.kind !== 'image'),
  );

  async function chooseFromDevice() {
    if (picking) return;
    setPicking(true);
    try {
      const mediaTypes: ImagePicker.MediaType[] =
        filter === 'Videos' ? ['videos'] : filter === 'Photos' ? ['images'] : ['videos', 'images'];
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes,
        allowsMultipleSelection: true,
        orderedSelection: true,
        selectionLimit: 12,
        quality: 1,
      });
      if (result.canceled) return;
      const clips = result.assets.map<Clip>((asset) => ({
        id: asset.assetId ?? asset.uri,
        uri: asset.uri,
        kind: asset.type === 'image' ? 'image' : 'video',
        name:
          asset.fileName?.replace(/\.[^.]+$/, '') || (asset.type === 'image' ? 'Photo' : 'Video'),
        duration: asset.duration ?? (asset.type === 'image' ? 3000 : 0),
        role: 'Retake',
      }));
      setFootage((existing) => [
        ...new Map([...existing, ...clips].map((clip) => [clip.id, clip])).values(),
      ]);
      setSelected((ids) => [...new Set([...ids, ...clips.map((clip) => clip.id)])]);
    } catch {
      Alert.alert('Media unavailable', 'Cutflow could not open the device library. Try again.');
    } finally {
      setPicking(false);
    }
  }

  function addClips() {
    if (reference && selectedClips.every((clip) => !clip.uri)) {
      router.push({ pathname: '/clip-order', params: { reference: 'v3' } });
      return;
    }
    const localClips = selectedClips.filter((clip) => clip.uri);
    if (!localClips.length) return;
    if (mode === 'append' && active) {
      const existing = new Set(active.clips.map((clip) => clip.id));
      updateProject({
        ...active,
        clips: [...active.clips, ...localClips.filter((clip) => !existing.has(clip.id))],
      });
      router.back();
      return;
    }
    createProject(localClips);
    router.replace('/clip-order');
  }

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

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
                  source={thumbnail(clip, reference)}
                  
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
            <MediaImage className="w-17 h-17" source={thumbnail(clip, reference)}  />
          </Pressable>
        ))}
        {reference && count ? (
          <IconAction className="bg-divider rounded-pill"
            icon="more"
            label="Manage selected clips"
            onPress={() => setSelected([])}
            
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}


