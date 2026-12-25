import { useEvent } from 'expo';
import { useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import type { VideoPlayer } from 'expo-video';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import { Copy, Glass, IconAction, IconTile, Pill, Row } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/config/design-tokens';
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
        <Glass style={styles.toolbar}>
          {tools.map(({ label, icon }) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: label === activeTool }}
              key={label}
              onPress={() => activateTool(label)}
              style={styles.tool}
            >
              <Icon
                name={label === 'Audio' && muted ? 'mute' : icon}
                color={label === activeTool ? colors.primary : colors.text}
                size={25}
              />
              <Copy
                variant="caption"
                color={label === activeTool ? colors.primary : colors.secondary}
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
            <Glass style={styles.export}>
              <Copy variant="small">Export</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Glass style={styles.preview}>
        {validVideo ? (
          <VideoView
            player={player}
            nativeControls={false}
            contentFit="contain"
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <MediaImage
            source={
              reference
                ? designAssets.creatorPortrait
                : activeClip?.uri
                  ? { uri: activeClip.uri }
                  : undefined
            }
            style={styles.portrait}
          />
        )}
        <Pill label="9:16" mood="neutral" style={styles.ratio} />
        {reference || currentCaptions?.[0]?.text ? (
          <Glass frosted style={styles.caption}>
            <Copy
              variant="label"
              color={currentCaptionStyle === 'Clean' ? colors.text : colors.primary}
              style={styles.center}
            >
              {reference ? 'edit faster.' : currentCaptions?.[0]?.text}
            </Copy>
          </Glass>
        ) : null}
      </Glass>
      <Row style={styles.transport}>
        <Copy variant="small" style={styles.counter}>
          {durationLabel(elapsed)} / {durationLabel(total)}
        </Copy>
        <IconAction
          icon={reference ? (referencePlaying ? 'pause' : 'play') : isPlaying ? 'pause' : 'play'}
          label={isPlaying ? 'Pause video' : 'Play video'}
          onPress={() => {
            if (reference) setReferencePlaying((value) => !value);
            else if (isPlaying) player.pause();
            else if (validVideo) player.play();
          }}
          disabled={!reference && !validVideo}
          style={styles.round}
        />
        <Row style={styles.transportActions}>
          <IconAction
            icon="back"
            label="Go to start"
            style={styles.round}
            onPress={() => {
              setSelected(0);
              if (validVideo) player.seekBy(-player.currentTime);
            }}
          />
          <IconAction
            icon="more"
            label="Timeline actions"
            style={styles.round}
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
      <Glass style={styles.timeline}>
        <Row style={styles.ruler}>
          {(reference
            ? ['00:00', '00:25', '00:50', '01:15', '01:43']
            : [0, 0.25, 0.5, 0.75, 1].map((part) => durationLabel(total * part))
          ).map((mark, index) => (
            <Copy key={index} variant="caption" color={colors.secondary}>
              {mark}
            </Copy>
          ))}
        </Row>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.frames}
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
              <MediaImage
                source={source}
                style={[styles.frame, index === selected && styles.selectedFrame]}
              />
            </Pressable>
          ))}
          <IconAction
            icon="plus"
            label="Add media"
            style={styles.frameAdd}
            onPress={() =>
              router.push({ pathname: '/gallery', params: { ...params, mode: 'append' } })
            }
          />
        </ScrollView>
        <Row style={styles.wave}>
          <Icon name={muted ? 'mute' : 'volume'} size={15} />
          {reference ? (
            waveform.map((height, index) => <View key={index} style={[styles.bar, { height }]} />)
          ) : (
            <Copy variant="caption" color={colors.primary}>
              {muted ? 'Audio muted' : 'Original audio'}
            </Copy>
          )}
        </Row>
        {reference ? (
          <Row style={styles.captions}>
            {['Today we’re exploring', 'AI can help you', 'Let’s start'].map((caption) => (
              <View key={caption} style={styles.captionCell}>
                <Copy variant="caption" color={colors.success} numberOfLines={1}>
                  {caption}
                </Copy>
              </View>
            ))}
          </Row>
        ) : null}
        {reference ? (
          <View
            pointerEvents="none"
            style={[styles.playhead, { left: `${Math.min(94, 18 + selected * 11)}%` }]}
          />
        ) : null}
      </Glass>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/compare', params })}
      >
        <Glass style={styles.review}>
          <IconTile icon="scissors" size={36} />
          <View style={styles.counter}>
            <Copy variant="label" color={colors.primary}>
              {reference ? '3 AI cuts to review' : 'Review AI cuts'}
            </Copy>
            <Copy variant="caption" color={colors.secondary}>
              {reference ? '20s removed · Restore any cut' : 'Suggested edits appear here'}
            </Copy>
          </View>
          <Icon name="chevronRight" />
        </Glass>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  export: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.md },
  preview: {
    aspectRatio: 1.09,
    maxHeight: 380,
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: radius.panel,
  },
  portrait: { height: '100%', aspectRatio: 0.565, borderRadius: 0 },
  ratio: { position: 'absolute', right: 10, top: 8 },
  caption: {
    position: 'absolute',
    bottom: space.sm,
    minWidth: '47%',
    maxWidth: '82%',
    padding: space.md,
    borderRadius: 10,
  },
  center: { textAlign: 'center', fontFamily: fonts.bold },
  transport: { minHeight: 50, justifyContent: 'space-between' },
  counter: { flex: 1 },
  transportActions: { flex: 1, justifyContent: 'flex-end', gap: 3 },
  round: { width: 31, height: 31, borderRadius: radius.pill, backgroundColor: colors.line },
  timeline: { padding: space.sm, gap: 5, marginBottom: space.xs, borderRadius: radius.md },
  ruler: { justifyContent: 'space-between' },
  frames: { gap: 2, flexGrow: 1, paddingVertical: 1 },
  frame: { width: 42, height: 44, borderRadius: 4, borderWidth: 1.5, borderColor: 'transparent' },
  selectedFrame: { borderColor: colors.primary },
  frameAdd: { width: 27, height: 44, borderRadius: 5, backgroundColor: colors.line },
  wave: {
    minHeight: 34,
    gap: 2,
    overflow: 'hidden',
    backgroundColor: colors.lavender,
    borderRadius: 4,
    paddingHorizontal: 5,
  },
  bar: { minWidth: 1, flex: 1, backgroundColor: colors.primary, borderRadius: 2 },
  captions: { gap: 3, marginBottom: space.sm },
  captionCell: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.successSurface,
    borderRadius: 4,
    paddingVertical: 5,
  },
  playhead: {
    width: 2,
    top: 19,
    bottom: 12,
    position: 'absolute',
    backgroundColor: colors.primary,
  },
  review: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.lavender,
  },
  toolbar: { flexDirection: 'row', minHeight: 64, borderRadius: radius.card },
  tool: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
});
