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
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';

const referenceFrames = [
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.creatorWide,
  designAssets.creatorWide,
  designAssets.deskBRoll,
  designAssets.deskBRoll,
];
const waveform = [
  7, 16, 12, 20, 7, 16, 24, 11, 17, 9, 19, 7, 23, 14, 8, 20, 12, 6, 24, 10, 16, 9, 21, 14, 6, 17,
  24, 10, 16, 7, 20, 15, 9, 18, 24, 10, 16, 8, 22, 13, 6, 19, 11, 23, 17, 9, 15, 20, 7, 16, 10, 21,
  13, 8, 19, 24, 10, 17,
];
const tools: { label: string; icon: IconName }[] = [
  { label: 'Media', icon: 'plus' },
  { label: 'Trim', icon: 'scissors' },
  { label: 'Captions', icon: 'film' },
  { label: 'Audio', icon: 'volume' },
  { label: 'AI cuts', icon: 'gear' },
];

function setPlaybackMuted(player: VideoPlayer, value: boolean) {
  player.muted = value;
}

export function TimelineScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, currentCaptions, currentCaptionStyle } = useProjects();
  const project = reference ? referenceProject : active;
  const [selected, setSelected] = useState(reference ? 1 : 0);
  const [activeTool, setActiveTool] = useState('Trim');
  const [referencePlaying, setReferencePlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const activeClip = project?.clips[selected] ?? project?.clips[0];
  const validVideo = activeClip?.uri && activeClip.kind !== 'image' ? activeClip.uri : null;
  const player = useVideoPlayer(validVideo, (instance) => {
    instance.timeUpdateEventInterval = 0.25;
    instance.muted = muted;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { currentTime } = useEvent(player, 'timeUpdate', {
    currentTime: 0,
    currentLiveTimestamp: null,
    currentOffsetFromLive: null,
    bufferedPosition: 0,
  });
  const total = reference ? 103_000 : projectDuration(project?.clips ?? []);
  const elapsed = reference
    ? selected * 18_000
    : currentTime * 1000 + projectDuration(project?.clips.slice(0, selected) ?? []);
  const params = reference ? { reference: 'v3' } : {};

  function activateTool(label: string) {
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
      footer={
        <Glass className="flex-row min-h-16 rounded-card" >
          {tools.map(({ label, icon }) => (
            <Pressable className="flex-1 items-center justify-center gap-1"
              accessibilityRole="button"
              accessibilityState={{ selected: label === activeTool }}
              key={label}
              onPress={() => activateTool(label)}
              
            >
              <Icon
                name={label === 'Audio' && muted ? 'mute' : icon}
                color={label === activeTool ? colors.primary : colors.text}
                size={25}
              />
              <Copy className={classes(label === activeTool ? 'text-primary' : 'text-secondary')}
                variant="caption"
                
              >
                {label}
              </Copy>
            </Pressable>
          ))}
        </Glass>
      }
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
      <Glass className="p-2 gap-[5px] mb-[6px] rounded-surface" >
        <Row className="justify-between" >
          {(reference
            ? ['00:00', '00:25', '00:50', '01:15', '01:43']
            : [0, 0.25, 0.5, 0.75, 1].map((part) => durationLabel(total * part))
          ).map((mark, index) => (
            <Copy className="text-secondary" key={index} variant="caption" >
              {mark}
            </Copy>
          ))}
        </Row>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-[2px] grow py-[1px]"
        >
          {(reference
            ? referenceFrames.map((source) => ({ source }))
            : (project?.clips ?? []).map((clip) => ({
                source: clip.kind === 'image' && clip.uri ? { uri: clip.uri } : undefined,
              }))
          ).map(({ source }, index) => (
            <Pressable
              key={index}
              accessibilityRole="button"
              accessibilityState={{ selected: index === selected }}
              accessibilityLabel={`Select clip ${index + 1}`}
              onPress={() => setSelected(index)}
            >
              <MediaImage className={classes('w-[42px] h-11 rounded-[4px] border-[1.5px] border-transparent', index === selected && 'border-primary')}
                source={source}
                
              />
            </Pressable>
          ))}
          <IconAction className="w-[27px] h-11 rounded-[5px] bg-divider"
            icon="plus"
            label="Add media"
            
            onPress={() =>
              router.push({ pathname: '/gallery', params: { ...params, mode: 'append' } })
            }
          />
        </ScrollView>
        <Row className="min-h-[34px] gap-[2px] overflow-hidden bg-lavender rounded-[4px] px-[5px]" >
          <Icon name={muted ? 'mute' : 'volume'} size={15} />
          {reference ? (
            waveform.map((height, index) => <View className="min-w-[1px] flex-1 bg-primary rounded-[2px]" key={index} style={{ height }} />)
          ) : (
            <Copy className="text-primary" variant="caption" >
              {muted ? 'Audio muted' : 'Original audio'}
            </Copy>
          )}
        </Row>
        {reference ? (
          <Row className="gap-[3px] mb-2" >
            {['Today we’re exploring', 'AI can help you', 'Let’s start'].map((caption) => (
              <View className="flex-1 items-center bg-success-surface rounded-[4px] py-[5px]" key={caption} >
                <Copy className="text-success" variant="caption"  numberOfLines={1}>
                  {caption}
                </Copy>
              </View>
            ))}
          </Row>
        ) : null}
        {reference ? (
          <View className="w-[2px] top-[19px] bottom-3 absolute bg-primary"
            pointerEvents="none"
            style={{ left: `${Math.min(94, 18 + selected * 11)}%` }}
          />
        ) : null}
      </Glass>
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


