import { BlurTargetView } from 'expo-blur';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, Pill, Row } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { ChoiceSheet } from '@/components/ui/settings-row';
import { designAssets } from '@/config/design-assets';
import { useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/config/design-tokens';
import { durationLabel, useProjects } from '@/stores/project-store';
import type { Clip } from '@/stores/project-store';

type Resolution = '1080p' | '720p';

export function RecordScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const reference = useDesignReference();
  const { active, createProject, updateProject } = useProjects();
  const [permission, askCamera] = useCameraPermissions();
  const [micPermission, askMic] = useMicrophonePermissions();
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const [scriptVisible, setScriptVisible] = useState(true);
  const [script, setScript] = useState(
    reference ? 'What if AI could help you edit your videos in minutes?' : '',
  );
  const [resolution, setResolution] = useState<Resolution>('1080p');
  const [choosingResolution, setChoosingResolution] = useState(false);
  const camera = useRef<CameraView>(null);
  const cameraSurface = useRef<ComponentRef<typeof View>>(null);
  const startTime = useRef(0);
  const focusedRef = useRef(false);
  const recordingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      focusedRef.current = true;
      setFocused(true);
      return () => {
        focusedRef.current = false;
        setFocused(false);
        setReady(false);
      };
    }, []),
  );

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setElapsed(Date.now() - startTime.current), 250);
    return () => clearInterval(timer);
  }, [recording]);

  async function startOrStop() {
    if (reference) return;
    if (recordingRef.current) {
      camera.current?.stopRecording();
      return;
    }
    try {
      if (!permission?.granted) {
        const result = await askCamera();
        if (!result.granted)
          Alert.alert(
            'Camera access',
            'Allow camera access in your device settings to record footage.',
          );
        return;
      }
      if (!muted && !micPermission?.granted) {
        const result = await askMic();
        if (!result.granted) {
          setMuted(true);
          return;
        }
      }
      if (!camera.current || !ready) return;
      recordingRef.current = true;
      setRecording(true);
      setElapsed(0);
      startTime.current = Date.now();
      const take = await camera.current.recordAsync();
      if (!take?.uri || !focusedRef.current) return;
      const clip: Clip = {
        id: `take-${startTime.current}`,
        uri: take.uri,
        kind: 'video',
        name: 'New take',
        duration: Date.now() - startTime.current,
        role: 'Retake',
      };
      if (mode === 'append' && active) updateProject({ ...active, clips: [...active.clips, clip] });
      else createProject([clip]);
      router.replace('/clip-order');
    } catch {
      Alert.alert('Recording unavailable', 'Cutflow could not record a video on this device.');
    } finally {
      recordingRef.current = false;
      setRecording(false);
    }
  }

  const activeRecording = reference || recording;
  return (
    <Screen
      keyboard
      footer={
        <Action
          label={activeRecording ? 'Stop & use take' : 'Start recording'}
          onPress={() => void startOrStop()}
        />
      }
    >
      <ScreenHeader
        title="Record a take"
        subtitle="Main footage"
        trailing={
          <Pill label={resolution} mood="neutral" onPress={() => setChoosingResolution(true)} />
        }
      />
      <View style={styles.cameraFrame}>
        {reference ? (
          <MediaImage
            source={designAssets.creatorPortrait}
            style={StyleSheet.absoluteFill}
            blurTarget={cameraSurface}
          />
        ) : focused && permission?.granted ? (
          <BlurTargetView ref={cameraSurface} style={StyleSheet.absoluteFill}>
            <CameraView
              ref={camera}
              style={StyleSheet.absoluteFill}
              mode="video"
              facing="front"
              mute={muted}
              videoQuality={resolution}
              onCameraReady={() => setReady(true)}
            />
          </BlurTargetView>
        ) : (
          <View style={styles.noCamera}>
            <Icon name="camera" size={56} />
            <Copy color={colors.secondary}>Camera access is needed to record.</Copy>
          </View>
        )}
        <Glass style={styles.timer}>
          <View style={styles.dot} />
          <Copy variant="label">{reference ? '00:14' : durationLabel(elapsed)}</Copy>
        </Glass>
        {scriptVisible ? (
          <Glass frosted blurTarget={cameraSurface} style={styles.script}>
            <Copy variant="caption" color={colors.primary}>
              SCRIPT
            </Copy>
            <TextInput
              accessibilityLabel="Teleprompter script"
              value={script}
              onChangeText={setScript}
              placeholder="Add your script"
              placeholderTextColor={colors.secondary}
              multiline
              style={styles.scriptInput}
            />
          </Glass>
        ) : null}
      </View>
      <Row style={styles.controls}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: scriptVisible }}
          onPress={() => setScriptVisible((value) => !value)}
          style={styles.control}
        >
          <Icon name="film" color={colors.text} size={26} />
          <Copy variant="caption" color={colors.secondary}>
            Script
          </Copy>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={activeRecording ? 'Stop recording' : 'Start recording'}
          onPress={() => void startOrStop()}
          style={styles.record}
        >
          <View style={[styles.recordIndicator, activeRecording && styles.stopIndicator]} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: recording, selected: !muted }}
          disabled={recording}
          onPress={() => setMuted((value) => !value)}
          style={styles.control}
        >
          <Icon name={muted ? 'mute' : 'mic'} color={colors.text} size={26} />
          <Copy variant="caption" color={colors.secondary}>
            {muted ? 'Mic off' : 'Mic on'}
          </Copy>
        </Pressable>
      </Row>
      {choosingResolution ? (
        <ChoiceSheet
          title="Resolution"
          choices={['1080p', '720p']}
          selected={resolution}
          onChange={(item) => setResolution(item as Resolution)}
          onClose={() => setChoosingResolution(false)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraFrame: {
    aspectRatio: 0.73,
    maxHeight: 520,
    borderRadius: radius.panel,
    overflow: 'hidden',
    backgroundColor: colors.lavender,
  },
  noCamera: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
    padding: space.gutter,
  },
  timer: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    minWidth: 102,
    minHeight: 30,
  },
  dot: { width: 10, height: 10, borderRadius: radius.pill, backgroundColor: colors.error },
  script: {
    position: 'absolute',
    bottom: space.md,
    left: space.md,
    right: space.md,
    borderRadius: radius.control,
    padding: space.md,
    gap: space.xs,
    backgroundColor: colors.glassTint,
  },
  scriptInput: {
    color: colors.text,
    fontFamily: fonts.displayBold,
    textAlignVertical: 'top',
    fontSize: 19,
    lineHeight: 24,
    minHeight: 67,
    maxHeight: 125,
    padding: 0,
  },
  controls: { justifyContent: 'space-between', paddingHorizontal: space.xl, paddingTop: space.lg },
  control: { minWidth: 42, gap: 4, alignItems: 'center' },
  record: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  recordIndicator: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.error,
  },
  stopIndicator: { borderRadius: radius.sm },
});
