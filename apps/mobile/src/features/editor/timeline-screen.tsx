import { TimelineToolbar } from '@/features/editor/components/timeline-toolbar';
import { TimelineTrack } from '@/features/editor/components/timeline-track';
import { useTimelinePlayback } from '@/features/editor/hooks/use-timeline-playback';
import type { TimelineTool } from '@/features/editor/types/timeline';
import { setPlaybackMuted } from '@/features/editor/utils/video-playback';
import { absoluteFill } from '@/constants/native-layout';
import { classes } from '@/utils/classes';
import { useEvent } from 'expo';
import { useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import type { VideoPlayer } from 'expo-video';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/types/ui';
import { MediaImage } from '@/components/ui/media-image';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { IconTile } from '@/components/ui/icon-tile';
import { Pill } from '@/components/ui/pill';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { designAssets } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { referenceProject } from '@/data/reference-project';
import { colors, fonts, radius, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';

export function TimelineScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, currentCaptions, currentCaptionStyle } = useProjects();
  const project = reference ? referenceProject : active;
  const [selected, setSelected] = useState(reference ? 1 : 0);
  const [activeTool, setActiveTool] = useState<TimelineTool>('Trim');
  const [referencePlaying, setReferencePlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const activeClip = project?.clips[selected] ?? project?.clips[0];
  const validVideo = activeClip?.uri && activeClip.kind !== 'image' ? activeClip.uri : null;
  const { player, isPlaying, currentTime } = useTimelinePlayback(validVideo, muted);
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
          >
            <Glass className="px-3 py-2 rounded-surface" >
              <Copy variant="small">Export</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Glass className="aspect-[1.09] max-h-95 items-center overflow-hidden rounded-panel" >
        {validVideo ? (
          <VideoView
            player={player}
            nativeControls={false}
            contentFit="contain"
            style={absoluteFill}
          />
        ) : (
          <MediaImage className="h-full aspect-[0.565] rounded-none"
            source={
              reference
                ? designAssets.creatorPortrait
                : activeClip?.uri
                  ? { uri: activeClip.uri }
                  : undefined
            }
            
          />
        )}
        <Pill className="absolute right-[10px] top-2" label="9:16" mood="neutral"  />
        {reference || currentCaptions?.[0]?.text ? (
          <Glass className="absolute bottom-2 min-w-[47%] max-w-[82%] p-3 rounded-[10px]" frosted >
            <Copy className={classes(currentCaptionStyle === 'Clean' ? 'text-ink' : 'text-primary', 'text-center font-emphasis')}
              variant="label"
              
              
            >
              {reference ? 'edit faster.' : currentCaptions?.[0]?.text}
            </Copy>
          </Glass>
        ) : null}
      </Glass>
      <Row className="min-h-[50px] justify-between" >
        <Copy className="flex-1" variant="small" >
          {durationLabel(elapsed)} / {durationLabel(total)}
        </Copy>
        <IconAction className="w-[31px] h-[31px] rounded-pill bg-divider"
          icon={reference ? (referencePlaying ? 'pause' : 'play') : isPlaying ? 'pause' : 'play'}
          label={isPlaying ? 'Pause video' : 'Play video'}
          onPress={() => {
            if (reference) setReferencePlaying((value) => !value);
            else if (isPlaying) player.pause();
            else if (validVideo) player.play();
          }}
          disabled={!reference && !validVideo}
          
        />
        <Row className="flex-1 justify-end gap-[3px]" >
          <IconAction className="w-[31px] h-[31px] rounded-pill bg-divider"
            icon="back"
            label="Go to start"
            
            onPress={() => {
              setSelected(0);
              if (validVideo) player.seekBy(-player.currentTime);
            }}
          />
          <IconAction className="w-[31px] h-[31px] rounded-pill bg-divider"
            icon="more"
            label="Timeline actions"
            
            onPress={() =>
              Alert.alert('Timeline', undefined, [
                {
                  text: 'Review AI cuts',
                  onPress: () => router.push({ pathname: '/compare', params }),
                },
                { text: 'Cancel', style: 'cancel' },
              ])
            }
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
        <Glass className="flex-row items-center gap-2 p-2 rounded-surface bg-lavender" >
          <IconTile icon="scissors" size={36} />
          <View className="flex-1" >
            <Copy className="text-primary" variant="label" >
              {reference ? '3 AI cuts to review' : 'Review AI cuts'}
            </Copy>
            <Copy className="text-secondary" variant="caption" >
              {reference ? '20s removed · Restore any cut' : 'Suggested edits appear here'}
            </Copy>
          </View>
          <Icon name="chevronRight" />
        </Glass>
      </Pressable>
    </Screen>
  );
}


