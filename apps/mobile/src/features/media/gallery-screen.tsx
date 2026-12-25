import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import { MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, IconAction, Row, SectionTitle } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';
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
            <Glass style={styles.albums}>
              <Copy variant="small">Albums</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Row style={styles.filters}>
        {filters.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === filter }}
            onPress={() => setFilter(item)}
            style={[styles.filter, item === filter && styles.selectedFilter]}
          >
            <Copy variant="label" color={item === filter ? colors.white : colors.secondary}>
              {item}
            </Copy>
          </Pressable>
        ))}
      </Row>
      {visible.length ? (
        <View style={styles.grid}>
          {visible.map((clip) => {
            const number = selected.indexOf(clip.id) + 1;
            return (
              <Pressable
                key={clip.id}
                accessibilityRole="checkbox"
                accessibilityLabel={clip.name}
                aria-checked={number > 0}
                onPress={() => toggle(clip.id)}
                style={styles.gridItem}
              >
                <MediaImage
                  source={thumbnail(clip, reference)}
                  style={[styles.image, !!number && styles.selectedImage]}
                >
                  <View style={[styles.badge, !!number && styles.selectedBadge]}>
                    <Copy variant="caption" color={number ? colors.white : colors.secondary}>
                      {number || '○'}
                    </Copy>
                  </View>
                  {clip.kind === 'video' ? (
                    <View style={styles.duration}>
                      <Copy variant="caption">{durationLabel(clip.duration)}</Copy>
                    </View>
                  ) : null}
                </MediaImage>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Glass style={styles.empty}>
          <Copy variant="heading">Choose from your library</Copy>
          <Copy color={colors.secondary} style={styles.center}>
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
      <SectionTitle
        style={styles.selectedTitle}
        detail={
          <Copy variant="small" color={colors.secondary}>
            {durationLabel(projectDuration(selectedClips))} total
          </Copy>
        }
      >
        Selected ({count})
      </SectionTitle>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.selectionScroll}
        contentContainerStyle={styles.selection}
      >
        {selectedClips.map((clip) => (
          <Pressable
            key={clip.id}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${clip.name}`}
            onPress={() => toggle(clip.id)}
          >
            <MediaImage source={thumbnail(clip, reference)} style={styles.selectedThumbnail} />
          </Pressable>
        ))}
        {reference && count ? (
          <IconAction
            icon="more"
            label="Manage selected clips"
            onPress={() => setSelected([])}
            style={styles.more}
          />
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  albums: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md },
  filters: { gap: space.xs, marginBottom: space.md },
  filter: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  selectedFilter: { backgroundColor: colors.primary },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: '2%',
    rowGap: 9,
    marginBottom: space.md,
  },
  gridItem: { width: '32%' },
  image: { aspectRatio: 1.06, borderRadius: radius.md, borderColor: 'transparent', borderWidth: 2 },
  selectedImage: { borderColor: colors.primary },
  badge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  selectedBadge: { backgroundColor: colors.primary },
  duration: {
    position: 'absolute',
    left: 5,
    bottom: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  selectedTitle: { fontSize: 14 },
  selectionScroll: { flexGrow: 0 },
  selection: { gap: space.sm, alignItems: 'center' },
  selectedThumbnail: { width: 68, height: 68 },
  more: { backgroundColor: colors.line, borderRadius: radius.pill },
  empty: {
    gap: space.md,
    minHeight: 230,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.gutter,
    marginBottom: space.lg,
  },
  center: { textAlign: 'center' },
});
