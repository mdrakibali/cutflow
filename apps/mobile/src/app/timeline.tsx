import { TimelineToolbar } from '@/features/editor/components/timeline-toolbar';
import { TimelineTrack } from '@/features/editor/components/timeline-track';
import { useTimelinePlayback } from '@/features/editor/hooks/use-timeline-playback';
import type { TimelineTool } from '@/features/editor/types/timeline';
import { setPlaybackMuted } from '@/features/editor/utils/video-playback';
import { ABSOLUTE_FILL } from '@/constants/native-layout';
import { classes } from '@/utils/classes';

import { useRouter } from 'expo-router';
import { VideoView } from 'expo-video';

import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';

import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { IconTile } from '@/components/ui/icon-tile';
import { Pill } from '@/components/ui/pill';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';

import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';

export default function TimelineScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, currentCaptions, currentCaptionStyle } = useProjects();
  const project = reference ? REFERENCE_PROJECT : active;
  const [selected, setSelected] = useState(reference ? 1 : 0);
  const [activeTool, setActiveTool] = useState<TimelineTool>('Trim');
  const [menu, setMenu] = useState<'trim' | 'actions'>();
  const [referencePlaying, setReferencePlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const activeClip = project?.clips[selected] ?? project?.clips[0];
  const validVideo = activeClip?.uri && activeClip.kind !== 'image' ? activeClip.uri : null;
  const { player, isPlaying, currentTime } = useTimelinePlayback(validVideo, muted);
  const playing = reference ? referencePlaying : isPlaying;
  const total = reference ? 103_000 : projectDuration(project?.clips ?? []);
  const elapsed = reference
    ? selected * 18_000
    : currentTime * 1000 + projectDuration(project?.clips.slice(0, selected) ?? []);
  const params = reference ? { reference: 'v3' } : {};

  function activateTool(label: TimelineTool) {
    setActiveTool(label);
    if (label === 'Media')
      router.push({ pathname: '/gallery', params: { ...params, mode: 'append' } });
    else if (label === 'Captions') router.push({ pathname: '/captions', params });
    else if (label === 'AI cuts') router.push({ pathname: '/compare', params });
    else if (label === 'Trim') setMenu('trim');
    else if (label === 'Audio') {
      setPlaybackMuted(player, !muted);
      setMuted(!muted);
    }
  }

  return (
    <Screen
      footer={<TimelineToolbar activeTool={activeTool} muted={muted} onToolPress={activateTool} />}
    >
      <ScreenHeader
        title={project?.name ?? 'Timeline'}
        subtitle={`${durationLabel(total)} · ${reference ? 'Edited' : 'Draft'}`}
        trailing={
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/export-settings', params })}
            hitSlop={7}
          >
            <Glass className="px-3 py-2 rounded-surface">
              <Copy variant="small">Export</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Glass className="aspect-[1.09] max-h-95 items-center overflow-hidden rounded-panel">
        {validVideo ? (
          <VideoView
            player={player}
            nativeControls={false}
            contentFit="contain"
            style={ABSOLUTE_FILL}
          />
        ) : (
          <MediaImage
            className="h-full aspect-[0.565] rounded-none"
            source={
              reference
                ? DESIGN_ASSETS.creatorPortrait
                : activeClip?.uri
                  ? { uri: activeClip.uri }
                  : undefined
            }
          />
        )}
        {reference ? (
          <Pill className="absolute right-[10px] top-2" label="9:16" mood="neutral" />
        ) : null}
        {reference || currentCaptions?.[0]?.text ? (
          <Glass className="absolute bottom-2 min-w-[47%] max-w-[82%] p-3 rounded-[10px]" frosted>
            <Copy
              className={classes(
                currentCaptionStyle === 'Clean' ? 'text-ink' : 'text-primary',
                'text-center font-emphasis',
              )}
              variant="label"
              numberOfLines={3}
            >
              {reference ? 'edit faster.' : currentCaptions?.[0]?.text}
            </Copy>
          </Glass>
        ) : null}
      </Glass>
      <Row className="min-h-[50px] justify-between">
        <Copy className="flex-1" variant="small">
          {durationLabel(elapsed)} / {durationLabel(total)}
        </Copy>
        <IconAction
          className="w-[31px] h-[31px] rounded-pill bg-muted-surface"
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Pause video' : 'Play video'}
          onPress={() => {
            if (reference) setReferencePlaying((value) => !value);
            else if (isPlaying) player.pause();
            else if (validVideo) player.play();
          }}
          disabled={!reference && !validVideo}
        />
        <Row className="flex-1 justify-end gap-[3px]">
          <IconAction
            className="w-[31px] h-[31px] rounded-pill bg-muted-surface"
            icon="back"
            label="Go to start"
            onPress={() => {
              setSelected(0);
              if (validVideo) player.seekBy(-player.currentTime);
            }}
          />
          <IconAction
            className="w-[31px] h-[31px] rounded-pill bg-muted-surface"
            icon="more"
            label="Timeline actions"
            onPress={() => setMenu('actions')}
          />
        </Row>
      </Row>
      <TimelineTrack
        clips={project?.clips ?? []}
        muted={muted}
        reference={reference}
        selected={selected}
        total={total}
        onAdd={() => router.push({ pathname: '/gallery', params: { ...params, mode: 'append' } })}
        onSelect={setSelected}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/compare', params })}
      >
        <Glass className="flex-row items-center gap-2 p-2 rounded-surface bg-lavender">
          <IconTile icon="scissors" size={36} />
          <View className="flex-1">
            <Copy className="text-primary" variant="label">
              {reference ? '3 AI cuts to review' : 'Review AI cuts'}
            </Copy>
            <Copy className="text-secondary" variant="caption">
              {reference ? '20s removed · Restore any cut' : 'Suggested edits appear here'}
            </Copy>
          </View>
          <Icon name="chevronRight" />
        </Glass>
      </Pressable>
      {menu ? (
        <BottomSheet
          title={menu === 'trim' ? 'Trim' : 'Timeline actions'}
          onClose={() => setMenu(undefined)}
        >
          {(dismiss) => (
            <View className="gap-2 pt-2">
              {menu === 'trim' ? (
                <>
                  <Copy className="text-secondary">
                    Manual trimming is unavailable. You can change clip order in your project.
                  </Copy>
                  <Action
                    label="Open clip order"
                    kind="secondary"
                    onPress={() =>
                      dismiss(() => router.dismissTo({ pathname: '/clip-order', params }))
                    }
                  />
                </>
              ) : (
                <Action
                  label="Review AI cuts"
                  kind="secondary"
                  onPress={() => dismiss(() => router.push({ pathname: '/compare', params }))}
                />
              )}
            </View>
          )}
        </BottomSheet>
      ) : null}
    </Screen>
  );
}
