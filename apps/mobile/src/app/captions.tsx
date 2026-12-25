import type { Tab } from '@/features/editor/types/caption-tab';
import { PRESETS, TABS } from '@/features/editor/constants/caption-options';
import { TRANSCRIPT } from '@/features/editor/data/reference-transcript';
import { classes } from '@/utils/classes';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { DeviceVideo } from '@/components/ui/device-video';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Glass } from '@/components/ui/glass';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { useLeaveConfirmation } from '@/hooks/use-leave-confirmation';

import { useProjects } from '@/hooks/use-projects';
import type { CaptionStyle } from '@/types/project';
import {
  createEmptyCaption,
  deleteCaptionById,
  sortCaptions,
} from '@/utils/caption-utils';

export default function CaptionsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, currentCaptions, currentCaptionStyle, saveCaptions } = useProjects();
  const savedCaptions = reference ? TRANSCRIPT : (currentCaptions ?? []);
  const savedPreset = reference ? 'Highlight' : (currentCaptionStyle ?? 'Clean');
  const [captions, setCaptions] = useState(savedCaptions);
  const [preset, setPreset] = useState<CaptionStyle>(savedPreset);
  const [selected, setSelected] = useState(reference ? 'highlight' : captions[0]?.id);
  const [newCaption, setNewCaption] = useState<string>();
  const [tab, setTab] = useState<Tab>('Transcript');
  const current = captions.find((caption) => caption.id === selected);
  const clip = active?.clips.find((item) => item.role === 'Main') ?? active?.clips[0];
  const leave = useLeaveConfirmation(
    preset !== savedPreset ||
      captions.length !== savedCaptions.length ||
      captions.some(({ text }, index) => text !== savedCaptions[index]?.text),
  );

  function done() {
    leave.allowLeave();
    if (!reference && active) saveCaptions(sortCaptions(captions), preset);
    router.dismissTo({ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} });
  }

  return (
    <Screen
      keyboard
      footer={<Action label="Save captions" onPress={done} disabled={!reference && !active} />}
    >
      <ScreenHeader
        title="Captions"
        subtitle={reference ? 'English · Auto-detected' : undefined}
        backFallback={{ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} }}
        trailing={
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !reference && !active }}
            disabled={!reference && !active}
            onPress={done}
            hitSlop={7}
            className={classes(!reference && !active && 'opacity-55')}
          >
            <Glass className="px-4 py-2 rounded-surface">
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Glass className="aspect-[1.6] items-center overflow-hidden rounded-panel">
        {clip?.uri && clip.kind !== 'image' ? (
          <DeviceVideo className="w-full h-full rounded-panel" uri={clip.uri} />
        ) : (
          <MediaImage
            className="h-full aspect-[0.75] rounded-none"
            source={
              reference ? DESIGN_ASSETS.creatorPortrait : clip?.uri ? { uri: clip.uri } : undefined
            }
          />
        )}
        {current?.text ? (
          <Glass
            className="absolute bottom-4 min-w-[58%] max-w-[82%] px-2 py-[6px] rounded-[10px]"
            frosted
          >
            {reference &&
            current.id === 'highlight' &&
            current.text === TRANSCRIPT[1]?.text &&
            preset === 'Highlight' ? (
              <>
                <Copy className="text-center" variant="label">
                  AI can help you
                </Copy>
                <Copy className="text-center font-emphasis text-[16px] text-primary">
                  edit faster.
                </Copy>
              </>
            ) : (
              <Copy
                className={classes(
                  preset === 'Highlight' ? 'text-primary' : 'text-ink',
                  'text-center',
                  preset === 'Bold' && 'font-emphasis text-[16px]',
                )}
                variant="label"
                numberOfLines={3}
              >
                {current.text}
              </Copy>
            )}
          </Glass>
        ) : null}
      </Glass>
      <Glass className="flex-row p-[3px] gap-1 rounded-surface my-2">
        {TABS.map((item) => (
          <Pressable
            className={classes(
              'flex-1 min-h-[30px] items-center justify-center rounded-[7px]',
              item === tab && 'bg-muted-surface',
            )}
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === tab }}
            onPress={() => setTab(item)}
          >
            <Copy className={item === tab ? 'text-ink' : 'text-secondary'} variant="small">
              {item}
            </Copy>
          </Pressable>
        ))}
      </Glass>
      {tab === 'Transcript' ? (
        <View className="gap-2 mb-4">
          {captions.map((caption) => (
            <Row
              className={classes(
                'min-h-[46px] rounded-small px-2 gap-3',
                selected === caption.id && 'bg-lavender',
              )}
              key={caption.id}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Show caption at ${caption.timestamp}`}
                onPress={() => setSelected(caption.id)}
              >
                <Copy
                  className={selected === caption.id ? 'text-primary' : 'text-secondary'}
                  variant="caption"
                >
                  {caption.timestamp}
                </Copy>
              </Pressable>
              <TextInput
                className="flex-1 font-control text-ink text-[13px] align-top py-2 border-b border-b-transparent focus:border-b-primary"
                accessibilityLabel={`Caption at ${caption.timestamp}`}
                value={caption.text}
                autoFocus={caption.id === newCaption}
                multiline
                onFocus={() => {
                  setSelected(caption.id);
                  if (caption.id === newCaption) setNewCaption(undefined);
                }}
                onChangeText={(text) =>
                  setCaptions((items) =>
                    items.map((item) => (item.id === caption.id ? { ...item, text } : item)),
                  )
                }
              />
              {!reference && active ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete caption at ${caption.timestamp}`}
                  hitSlop={6}
                  onPress={() =>
                    setCaptions((items) => deleteCaptionById(items, caption.id))
                  }
                >
                  <Copy variant="caption" className="text-error">
                    Remove
                  </Copy>
                </Pressable>
              ) : null}
            </Row>
          ))}
          {!reference && !captions.length ? (
            <WorkflowNotice title="No captions yet">
              {active
                ? 'Add a caption to start editing.'
                : 'Open a project to add and save captions.'}
            </WorkflowNotice>
          ) : null}
          {!reference && active ? (
            <Action
              label="Add caption"
              kind="secondary"
              icon="plus"
              onPress={() => {
                const created = createEmptyCaption(captions);
                setCaptions((items) => [...items, created]);
                setSelected(created.id);
                setNewCaption(created.id);
              }}
            />
          ) : null}
        </View>
      ) : null}
      <SectionTitle>Style presets</SectionTitle>
      <Row className="items-stretch">
        {PRESETS.map((item) => (
          <Pressable
            className="flex-1"
            key={item}
            accessibilityRole="radio"
            aria-checked={item === preset}
            onPress={() => setPreset(item)}
          >
            <Glass
              className={classes(
                'min-h-16 items-center justify-center gap-[2px] rounded-surface',
                item === preset && 'bg-lavender border-primary border-[1.5px]',
              )}
            >
              <Copy className={item === preset ? 'text-primary' : 'text-ink'} variant="heading">
                Aa
              </Copy>
              <Copy
                className={item === preset ? 'text-primary' : 'text-secondary'}
                variant="caption"
              >
                {item}
              </Copy>
            </Glass>
          </Pressable>
        ))}
      </Row>
      {leave.confirming ? (
        <ConfirmationDialog
          title="Discard caption changes?"
          message="Your edits since the last save will be lost."
          confirmLabel="Discard changes"
          cancelLabel="Keep editing"
          onCancel={leave.cancel}
          onConfirm={leave.discard}
        />
      ) : null}
    </Screen>
  );
}
