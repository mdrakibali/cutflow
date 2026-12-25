import { useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import type { CameraView } from 'expo-camera';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { useProjects } from '@/hooks/use-projects';
import type { ProjectEntryParams } from '@/types/navigation';
import type { Clip } from '@/types/project';

export function useRecording(reference: boolean) {
  const router = useRouter();
  const { mode } = useLocalSearchParams<ProjectEntryParams>();
  const { active, createProject, updateProject } = useProjects();
  const [permission, askCamera] = useCameraPermissions();
  const [micPermission, askMic] = useMicrophonePermissions();
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const camera = useRef<CameraView>(null);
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

  return {
    camera,
    focused,
    permission,
    recording,
    elapsed,
    muted,
    setMuted,
    setReady,
    startOrStop,
  };
}
