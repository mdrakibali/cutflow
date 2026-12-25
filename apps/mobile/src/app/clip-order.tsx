import { REFERENCE_IMAGES } from '@/features/media/data/reference-clip-images';
import { ClipActionsSheet } from '@/features/media/components/clip-actions-sheet';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { DeviceVideo } from '@/components/ui/device-video';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { Pill } from '@/components/ui/pill';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_CLIPS, REFERENCE_PROJECT } from '@/data/reference-project';
import { COLORS } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';
import type { Clip, ClipRole } from '@/types/project';

export default function ClipOrderScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, updateProject } = useProjects();
  const [referenceOrder, setReferenceOrder] = useState(REFERENCE_CLIPS);
  const [reordering, setReordering] = useState(false);
  const [menuClip, setMenuClip] = useState<Clip>();
  const [pendingRemove, setPendingRemove] = useState<Clip>();
  const project = reference ? REFERENCE_PROJECT : active;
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

  function renameClip(id: string, name: string) {
    changeClips(clips.map((clip) => (clip.id === id ? { ...clip, name } : clip)));
  }

  function removeClip(id: string) {
    const remaining = clips.filter((clip) => clip.id !== id);
    if (remaining.length && !remaining.some((clip) => clip.role === 'Main') && remaining[0]) {
      remaining[0] = { ...remaining[0], role: 'Main' };
    }
    changeClips(remaining);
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
          <Copy className="text-secondary text-center" variant="caption">
            Review all cuts before export
          </Copy>
        </>
      }
    >
      <ScreenHeader
        title={projectName}
        subtitle={reference ? 'New project' : `${clips.length} clips`}
        trailing={
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.dismissTo({
                pathname: '/studio',
                params: reference ? { reference: 'v3' } : {},
              })
            }
            hitSlop={7}
          >
            <Glass className="rounded-surface py-2 px-5">
              <Copy variant="small">Save</Copy>
            </Glass>
          </Pressable>
        }
      />
      {main?.uri && main.kind !== 'image' ? (
        <DeviceVideo
          className="aspect-[2.35] rounded-surface items-center justify-center"
          uri={main.uri}
        />
      ) : (
        <MediaImage
          className="aspect-[2.35] rounded-surface items-center justify-center"
          source={reference ? DESIGN_ASSETS.creatorWide : main?.uri ? { uri: main.uri } : undefined}
          duration={main ? durationLabel(main.duration) : undefined}
        >
          {reference ? (
            <Glass className="w-[45px] h-[45px] items-center justify-center rounded-surface">
              <Icon name="play" color={COLORS.text} size={26} />
            </Glass>
          ) : null}
        </MediaImage>
      )}
      <Row className="justify-between mt-[6px] mb-3">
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
        <Row className="gap-2 min-h-21 border-b border-b-divider" key={clip.id}>
          <MediaImage
            className="w-19 h-[62px] rounded-surface"
            source={
              reference
                ? REFERENCE_IMAGES[REFERENCE_CLIPS.findIndex((item) => item.id === clip.id)]
                : clip.kind === 'image' && clip.uri
                  ? { uri: clip.uri }
                  : undefined
            }
          />
          <View className="flex-1 gap-[3px]">
            <Copy variant="label" numberOfLines={1}>
              {clip.name}
            </Copy>
            <Copy className="text-secondary" variant="caption">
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
                label={`Actions for ${clip.name}`}
                onPress={() => setMenuClip(clip)}
                color={COLORS.secondary}
                boxed={false}
              />
            </>
          )}
        </Row>
      ))}
      <Glass className="bg-lavender border-transparent p-3 rounded-surface gap-[2px] my-2">
        <Copy className="text-primary" variant="label">
          Keep = protected footage
        </Copy>
        <Copy className="text-secondary" variant="small">
          AI will not remove sections from protected clips.
        </Copy>
      </Glass>
      <Row>
        <Action
          className="flex-1 min-h-[42px]"
          label="Import"
          kind="secondary"
          icon="gallery"
          onPress={addClips}
        />
        <Action
          className="flex-1 min-h-[42px]"
          label="Record"
          kind="secondary"
          icon="camera"
          onPress={() => router.push({ pathname: '/record', params: { mode: 'append' } })}
        />
      </Row>
      {!reference && clips.length ? (
        <View className="items-center pt-3">
          <PressableText label="Open timeline" onPress={() => router.push('/timeline')} />
        </View>
      ) : null}
      {menuClip ? (
        <ClipActionsSheet
          clip={menuClip}
          onClose={() => setMenuClip(undefined)}
          onRoleChange={(role) => setRole(menuClip.id, role)}
          onRename={(name) => renameClip(menuClip.id, name)}
          onRemove={() => setPendingRemove(menuClip)}
        />
      ) : null}
      {pendingRemove ? (
        <ConfirmationDialog
          title="Remove clip?"
          message={`“${pendingRemove.name}” will be removed from this project. Your original media stays on your device.`}
          confirmLabel="Remove clip"
          onCancel={() => setPendingRemove(undefined)}
          onConfirm={() => {
            removeClip(pendingRemove.id);
            setPendingRemove(undefined);
          }}
        />
      ) : null}
    </Screen>
  );
}
