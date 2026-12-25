import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { DeviceVideo, MediaImage } from '@/components/ui/media';
import {
  Action,
  Copy,
  Glass,
  IconAction,
  Pill,
  PressableText,
  Row,
  SectionTitle,
} from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { ChoiceSheet } from '@/components/ui/settings-row';
import { designAssets } from '@/config/design-assets';
import { referenceClips, referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';
import type { Clip, ClipRole } from '@/stores/project-store';

const roleOptions: ClipRole[] = ['Main', 'Retake', 'Keep'];
const referenceImages = [
  designAssets.creatorPortrait,
  designAssets.creatorWide,
  designAssets.deskBRoll,
];

export function ClipOrderScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, updateProject } = useProjects();
  const [referenceOrder, setReferenceOrder] = useState(referenceClips);
  const [reordering, setReordering] = useState(false);
  const [menuClip, setMenuClip] = useState<Clip>();
  const project = reference ? referenceProject : active;
  const clips = reference ? referenceOrder : (active?.clips ?? []);
  const main = clips.find((clip) => clip.role === 'Main') ?? clips[0];
  const projectName = project?.name ?? 'New project';

  function changeClips(next: Clip[]) {
    if (reference) setReferenceOrder(next);
    else if (active) updateProject({ ...active, clips: next });
  }

  function setRole(id: string, role: ClipRole) {
    changeClips(
      clips.map((clip) => {
        if (clip.id === id) return { ...clip, role };
        if (role === 'Main' && clip.role === 'Main') return { ...clip, role: 'Retake' };
        return clip;
      }),
    );
  }

  function move(index: number, delta: number) {
    const other = index + delta;
    if (other < 0 || other >= clips.length) return;
    const next = [...clips];
    const item = next.splice(index, 1)[0];
    if (!item) return;
    next.splice(other, 0, item);
    changeClips(next);
  }

  function addClips() {
    router.push({
      pathname: '/gallery',
      params: { mode: project ? 'append' : 'new', ...(reference ? { reference: 'v3' } : {}) },
    });
  }

  return (
    <Screen
      footer={
        <>
          <Action
            label="AI clean up"
            disabled={!clips.length}
            onPress={() =>
              router.push({ pathname: '/auto-edits', params: reference ? { reference: 'v3' } : {} })
            }
          />
          <Copy variant="caption" color={colors.secondary} style={styles.center}>
            Review all cuts before export
          </Copy>
        </>
      }
    >
      <ScreenHeader
        title={projectName}
        subtitle="New project"
        trailing={
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.replace({ pathname: '/studio', params: reference ? { reference: 'v3' } : {} })
            }
          >
            <Glass style={styles.save}>
              <Copy variant="small">Save</Copy>
            </Glass>
          </Pressable>
        }
      />
      {main?.uri && main.kind !== 'image' ? (
        <DeviceVideo uri={main.uri} style={styles.hero} />
      ) : (
        <MediaImage
          source={reference ? designAssets.creatorWide : main?.uri ? { uri: main.uri } : undefined}
          duration={main ? durationLabel(main.duration) : undefined}
          style={styles.hero}
        >
          {reference ? (
            <Glass style={styles.play}>
              <Icon name="play" color={colors.text} size={26} />
            </Glass>
          ) : null}
        </MediaImage>
      )}
      <Row style={styles.summary}>
        <Copy variant="label">
          {clips.length} clips · {durationLabel(projectDuration(clips))}
        </Copy>
        <Pill label="Add clips" icon="plus" onPress={addClips} />
      </Row>
      <SectionTitle
        detail={
          <PressableText
            label={reordering ? 'Done' : 'Reorder'}
            onPress={() => setReordering((current) => !current)}
          />
        }
      >
        Clip order
      </SectionTitle>
      {clips.map((clip, index) => (
        <Row key={clip.id} style={styles.clip}>
          <MediaImage
            source={
              reference
                ? referenceImages[referenceClips.findIndex((item) => item.id === clip.id)]
                : clip.kind === 'image' && clip.uri
                  ? { uri: clip.uri }
                  : undefined
            }
            style={styles.thumb}
          />
          <View style={styles.clipCopy}>
            <Copy variant="label" numberOfLines={1}>
              {clip.name}
            </Copy>
            <Copy variant="caption" color={colors.secondary}>
              {durationLabel(clip.duration)}
              {reference ? ' · 1080p' : ''}
            </Copy>
          </View>
          {reordering ? (
            <>
              <IconAction
                icon="arrowUp"
                label={`Move ${clip.name} up`}
                onPress={() => move(index, -1)}
                disabled={!index}
                boxed={false}
              />
              <IconAction
                icon="arrowDown"
                label={`Move ${clip.name} down`}
                onPress={() => move(index, 1)}
                disabled={index === clips.length - 1}
                boxed={false}
              />
            </>
          ) : (
            <>
              <Pill label={clip.role} mood={clip.role === 'Main' ? 'brand' : 'neutral'} />
              <IconAction
                icon="more"
                label={`Change role for ${clip.name}`}
                onPress={() => setMenuClip(clip)}
                color={colors.secondary}
                boxed={false}
              />
            </>
          )}
        </Row>
      ))}
      <Glass raised={false} style={styles.note}>
        <Copy variant="label" color={colors.primary}>
          Keep = protected footage
        </Copy>
        <Copy variant="small" color={colors.secondary}>
          AI will not remove sections from protected clips.
        </Copy>
      </Glass>
      <Row>
        <Action
          label="Import"
          kind="secondary"
          icon="gallery"
          onPress={addClips}
          style={styles.flex}
        />
        <Action
          label="Record"
          kind="secondary"
          icon="camera"
          onPress={() => router.push({ pathname: '/record', params: { mode: 'append' } })}
          style={styles.flex}
        />
      </Row>
      {!reference && clips.length ? (
        <View style={styles.manual}>
          <PressableText label="Open timeline" onPress={() => router.push('/timeline')} />
        </View>
      ) : null}
      {menuClip ? (
        <ChoiceSheet
          title="Clip role"
          choices={roleOptions}
          selected={menuClip.role}
          onClose={() => setMenuClip(undefined)}
          onChange={(role) => setRole(menuClip.id, role as ClipRole)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  save: { borderRadius: radius.md, paddingVertical: space.sm, paddingHorizontal: space.gutter },
  hero: {
    aspectRatio: 2.35,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: {
    width: 45,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  summary: { justifyContent: 'space-between', marginTop: 6, marginBottom: space.md },
  clip: { gap: space.sm, minHeight: 84, borderBottomWidth: 1, borderBottomColor: colors.line },
  thumb: { width: 76, height: 62, borderRadius: radius.md },
  clipCopy: { flex: 1, gap: 3 },
  note: {
    backgroundColor: colors.lavender,
    padding: space.md,
    borderRadius: radius.md,
    gap: 2,
    marginVertical: space.sm,
  },
  flex: { flex: 1, minHeight: 42 },
  manual: { alignItems: 'center', paddingTop: space.md },
  center: { textAlign: 'center' },
});
