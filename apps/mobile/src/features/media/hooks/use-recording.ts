import { useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import type { CameraView } from 'expo-camera';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { useLeaveConfirmation } from '@/hooks/use-leave-confirmation';
import { useProjects } from '@/hooks/use-projects';
import type { ProjectEntryParams } from '@/types/navigation';
import type { Clip } from '@/types/project';

export function useRecording(reference: boolean, scriptChanged: boolean) {
  const router = useRouter();
  const { mode } = useLocalSearchParams<ProjectEntryParams>();
  const { active, createProject, updateProject } = useProjects();
  const [permission, askCamera, getCameraPermission] = useCameraPermissions();
  const [micPermission, askMic, getMicrophonePermission] = useMicrophonePermissions();
  const [focused, setFocused] = useState(false);
  const [ready, setReady] = useState(false);
  const [recording, setRecording] = useState(false);
  const [pending, setPending] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [feedback, setFeedback] = useState<string>();
  const [elapsed, setElapsed] = useState(0);
  const [muted, setMuted] = useState(false);
  const camera = useRef<CameraView>(null);
  const startTime = useRef(0);
  const focusedRef = useRef(false);
  const recordingRef = useRef(false);
  const preparingRef = useRef(false);
  const stoppingRef = useRef(false);
  const discardRef = useRef(false);
  const leave = useLeaveConfirmation(recording || stopping || scriptChanged);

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

  useEffect(() => {
    if (!focused || reference) return;
    let activeListener = true;
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active' || preparingRef.current) return;
      void getCameraPermission()
        .then(({ granted }) => {
          if (!activeListener || granted === permission?.granted) return;
          setReady(false);
          if (granted) setFeedback(undefined);
        })
        .catch(() => undefined);
      void getMicrophonePermission().catch(() => undefined);
    });
    return () => {
      activeListener = false;
      listener.remove();
    };
  }, [focused, getCameraPermission, getMicrophonePermission, permission?.granted, reference]);

  async function startOrStop() {
    if (reference) {
      leave.allowLeave();
      router.dismissTo({ pathname: '/clip-order', params: { reference: 'v3' } });
      return;
    }
    if (recordingRef.current) {
      if (stoppingRef.current) return;
      stoppingRef.current = true;
      setStopping(true);
      camera.current?.stopRecording();
      return;
    }
    if (preparingRef.current) return;
    preparingRef.current = true;
    setPending(true);
    setFeedback(undefined);
    try {
      if (!permission?.granted) {
        const result = await askCamera();
        if (!result.granted)
          setFeedback(
            'Allow camera access to record footage. You can also enable it in device settings.',
          );
        return;
      }
      if (!muted && !micPermission?.granted) {
        const result = await askMic();
        if (!result.granted) {
          setMuted(true);
          setFeedback(
            'Microphone access is off. Start a recording to capture video without audio.',
          );
          return;
        }
      }
      if (!focusedRef.current || !camera.current || !ready) return;
      recordingRef.current = true;
      discardRef.current = false;
      setPending(false);
      setRecording(true);
      setElapsed(0);
      startTime.current = Date.now();
      const take = await camera.current.recordAsync();
      if (discardRef.current || !focusedRef.current) return;
      if (!take?.uri) {
        setFeedback('The camera did not return a video. Try recording another take.');
        return;
      }
      const clip: Clip = {
        id: `take-${startTime.current}`,
        uri: take.uri,
        kind: 'video',
        name: 'New take',
        duration: Date.now() - startTime.current,
        role: 'Retake',
      };
      leave.allowLeave();
      if (mode === 'append' && active) {
        updateProject({ ...active, clips: [...active.clips, clip] });
        router.dismissTo('/clip-order');
      } else {
        createProject([clip]);
        router.replace('/clip-order');
      }
    } catch {
      if (!discardRef.current && focusedRef.current)
        setFeedback('Cutflow could not record on this device. Try again.');
    } finally {
      recordingRef.current = false;
      preparingRef.current = false;
      stoppingRef.current = false;
      setRecording(false);
      setPending(false);
      setStopping(false);
    }
  }

  async function openSettings() {
    try {
      await Linking.openSettings();
    } catch {
      setFeedback('Open your device settings and allow camera access for Cutflow.');
    }
  }

  return {
    camera,
    focused,
    permission,
    recording,
    pending,
    stopping,
    ready,
    feedback,
    openSettings,
    cameraFailed: () => {
      setReady(false);
      setFeedback('The camera preview could not start. Leave the recorder and try again.');
    },
    confirmingDiscard: leave.confirming,
    keepRecording: leave.cancel,
    discardRecording: () => {
      discardRef.current = true;
      if (recordingRef.current && !stoppingRef.current) camera.current?.stopRecording();
      leave.discard();
    },
    elapsed,
    muted,
    setMuted,
    setReady,
    startOrStop,
  };
}
