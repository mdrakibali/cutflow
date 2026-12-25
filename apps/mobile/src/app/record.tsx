import { BlurSurface } from '@/components/ui/blur-surface';
import { useRecording } from '@/features/media/hooks/use-recording';
import type { Resolution } from '@/features/media/types/media';
import { ABSOLUTE_FILL } from '@/constants/native-layout';
import { classes } from '@/utils/classes';

import { CameraView } from 'expo-camera';

import { useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Glass } from '@/components/ui/glass';
import { Pill } from '@/components/ui/pill';
import { Row } from '@/components/ui/row';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { ChoiceSheet } from '@/components/ui/choice-sheet';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { COLORS } from '@/constants/design-tokens';
import { durationLabel } from '@/utils/project-duration';

export default function RecordScreen() {
  const reference = useDesignReference();
  const initialScript = reference ? 'What if AI could help you edit your videos in minutes?' : '';
  const [script, setScript] = useState(initialScript);
  const {
    camera,
    focused,
    permission,
    recording,
    pending,
    stopping,
    ready,
    feedback,
    openSettings,
    cameraFailed,
    confirmingDiscard,
    keepRecording,
    discardRecording,
    elapsed,
    muted,
    setMuted,
    setReady,
    startOrStop,
  } = useRecording(reference, script !== initialScript);
  const cameraSurface = useRef<ComponentRef<typeof View>>(null);
  const [scriptVisible, setScriptVisible] = useState(true);
  const [resolution, setResolution] = useState<Resolution>('1080p');
  const [choosingResolution, setChoosingResolution] = useState(false);
  const activeRecording = reference || recording;
  const disabled = !reference && (pending || stopping || (permission?.granted && !ready));
  const needsSettings = !reference && permission?.canAskAgain === false && !permission.granted;
  const recordLabel = stopping
    ? 'Saving take…'
    : activeRecording
      ? 'Stop & use take'
      : pending
        ? 'Checking permissions…'
        : permission?.granted && !ready
          ? 'Preparing camera…'
          : 'Start recording';
  return (
    <Screen
      keyboard
      footer={
        <Action
          label={needsSettings ? 'Open device settings' : recordLabel}
          disabled={disabled}
          onPress={() => void (needsSettings ? openSettings() : startOrStop())}
        />
      }
    >
      <ScreenHeader
        title="Record a take"
        subtitle="Main footage"
        trailing={
          <Pill
            label={resolution}
            mood="neutral"
            onPress={recording || pending ? undefined : () => setChoosingResolution(true)}
          />
        }
      />
      <View className="aspect-[0.73] max-h-130 rounded-panel overflow-hidden bg-lavender">
        {reference ? (
          <MediaImage
            className="absolute inset-0"
            source={DESIGN_ASSETS.creatorPortrait}
            blurTarget={cameraSurface}
          />
        ) : focused && permission?.granted ? (
          <BlurSurface ref={cameraSurface} className="absolute inset-0">
            <CameraView
              ref={camera}
              style={ABSOLUTE_FILL}
              mode="video"
              facing="front"
              mute={muted}
              videoQuality={resolution}
              onCameraReady={() => setReady(true)}
              onMountError={cameraFailed}
            />
          </BlurSurface>
        ) : (
          <View className="flex-1 items-center justify-center gap-4 p-5">
            <Icon name="camera" size={56} />
            <Copy className="text-secondary">Camera access is needed to record.</Copy>
          </View>
        )}
        <Glass className="absolute top-3 left-3 flex-row gap-2 items-center rounded-pill px-2 min-w-[102px] min-h-[30px]">
          <View className="w-[10px] h-[10px] rounded-pill bg-error" />
          <Copy variant="label">{reference ? '00:14' : durationLabel(elapsed)}</Copy>
        </Glass>
        {scriptVisible ? (
          <Glass
            className="absolute bottom-3 left-3 right-3 rounded-control p-3 gap-[6px] bg-glass-tint"
            frosted
            blurTarget={cameraSurface}
          >
            <Copy className="text-primary" variant="caption">
              SCRIPT
            </Copy>
            <TextInput
              className="text-ink font-display align-top text-[19px] leading-[24px] min-h-[67px] max-h-[125px] p-0"
              accessibilityLabel="Teleprompter script"
              value={script}
              onChangeText={setScript}
              placeholder="Add your script"
              placeholderTextColor={COLORS.secondary}
              multiline
            />
          </Glass>
        ) : null}
      </View>
      {feedback ? <WorkflowNotice title="Camera">{feedback}</WorkflowNotice> : null}
      <Row className="justify-between px-6 pt-4">
        <Pressable
          className="min-w-[42px] gap-1 items-center"
          accessibilityRole="button"
          accessibilityState={{ selected: scriptVisible }}
          onPress={() => setScriptVisible((value) => !value)}
        >
          <Icon name="film" color={COLORS.text} size={26} />
          <Copy className="text-secondary" variant="caption">
            Script
          </Copy>
        </Pressable>
        <Pressable
          className="w-16 h-16 rounded-pill items-center justify-center bg-white"
          accessibilityRole="button"
          accessibilityLabel={activeRecording ? 'Stop recording' : 'Start recording'}
          accessibilityState={{ disabled, busy: pending || stopping }}
          disabled={disabled}
          onPress={() => void (needsSettings ? openSettings() : startOrStop())}
        >
          <View
            className={classes('w-9 h-9 rounded-pill bg-error', activeRecording && 'rounded-small')}
          />
        </Pressable>
        <Pressable
          className="min-w-[42px] gap-1 items-center"
          accessibilityRole="button"
          accessibilityState={{ disabled: recording || pending, selected: !muted }}
          disabled={recording || pending}
          onPress={() => setMuted((value) => !value)}
        >
          <Icon name={muted ? 'mute' : 'mic'} color={COLORS.text} size={26} />
          <Copy className="text-secondary" variant="caption">
            {muted ? 'Mic off' : 'Mic on'}
          </Copy>
        </Pressable>
      </Row>
      {choosingResolution ? (
        <ChoiceSheet<Resolution>
          title="Resolution"
          choices={['1080p', '720p']}
          selected={resolution}
          onChange={setResolution}
          onClose={() => setChoosingResolution(false)}
        />
      ) : null}
      {confirmingDiscard ? (
        <ConfirmationDialog
          title={recording ? 'Discard this recording?' : 'Discard the script?'}
          message={
            recording
              ? 'The current take will be discarded. Saved clips stay in your project.'
              : 'Your unsaved teleprompter edits will be lost.'
          }
          confirmLabel={recording ? 'Discard recording' : 'Discard script'}
          cancelLabel={recording ? 'Keep recording' : 'Keep editing'}
          onCancel={keepRecording}
          onConfirm={discardRecording}
        />
      ) : null}
    </Screen>
  );
}
