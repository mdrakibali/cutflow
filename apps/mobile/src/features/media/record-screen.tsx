import { absoluteFill } from '@/constants/native-layout';
import { classes } from '@/utils/classes';
import { BlurTargetView } from 'expo-blur';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Pill } from '@/components/ui/pill';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ChoiceSheet } from '@/components/ui/choice-sheet';
import { designAssets } from '@/config/design-assets';
import { useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/constants/design-tokens';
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
      <View className="aspect-[0.73] max-h-130 rounded-panel overflow-hidden bg-lavender" >
        {reference ? (
          <MediaImage className="absolute inset-0"
            source={designAssets.creatorPortrait}
            
            blurTarget={cameraSurface}
          />
        ) : focused && permission?.granted ? (
          <BlurTargetView ref={cameraSurface} style={absoluteFill}>
            <CameraView
              ref={camera}
              style={absoluteFill}
              mode="video"
              facing="front"
              mute={muted}
              videoQuality={resolution}
              onCameraReady={() => setReady(true)}
            />
          </BlurTargetView>
        ) : (
          <View className="flex-1 items-center justify-center gap-4 p-5" >
            <Icon name="camera" size={56} />
            <Copy className="text-secondary" >Camera access is needed to record.</Copy>
          </View>
        )}
        <Glass className="absolute top-3 left-3 flex-row gap-2 items-center rounded-pill px-2 min-w-[102px] min-h-[30px]" >
          <View className="w-[10px] h-[10px] rounded-pill bg-error"  />
          <Copy variant="label">{reference ? '00:14' : durationLabel(elapsed)}</Copy>
        </Glass>
        {scriptVisible ? (
          <Glass className="absolute bottom-3 left-3 right-3 rounded-control p-3 gap-[6px] bg-glass-tint" frosted blurTarget={cameraSurface} >
            <Copy className="text-primary" variant="caption" >
              SCRIPT
            </Copy>
            <TextInput className="text-ink font-display align-top text-[19px] leading-[24px] min-h-[67px] max-h-[125px] p-0"
              accessibilityLabel="Teleprompter script"
              value={script}
              onChangeText={setScript}
              placeholder="Add your script"
              placeholderTextColor={colors.secondary}
              multiline
              
            />
          </Glass>
        ) : null}
      </View>
      <Row className="justify-between px-6 pt-4" >
        <Pressable className="min-w-[42px] gap-1 items-center"
          accessibilityRole="button"
          accessibilityState={{ selected: scriptVisible }}
          onPress={() => setScriptVisible((value) => !value)}
          
        >
          <Icon name="film" color={colors.text} size={26} />
          <Copy className="text-secondary" variant="caption" >
            Script
          </Copy>
        </Pressable>
        <Pressable className="w-16 h-16 rounded-pill items-center justify-center bg-white"
          accessibilityRole="button"
          accessibilityLabel={activeRecording ? 'Stop recording' : 'Start recording'}
          onPress={() => void startOrStop()}
          
        >
          <View className={classes('w-9 h-9 rounded-pill bg-error', activeRecording && 'rounded-small')}  />
        </Pressable>
        <Pressable className="min-w-[42px] gap-1 items-center"
          accessibilityRole="button"
          accessibilityState={{ disabled: recording, selected: !muted }}
          disabled={recording}
          onPress={() => setMuted((value) => !value)}
          
        >
          <Icon name={muted ? 'mute' : 'mic'} color={colors.text} size={26} />
          <Copy className="text-secondary" variant="caption" >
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


