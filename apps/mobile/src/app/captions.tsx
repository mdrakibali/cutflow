import type { Tab } from '@/features/editor/types/caption-tab';
import { presets, tabs } from '@/features/editor/constants/caption-options';
import { transcript } from '@/features/editor/data/reference-transcript';
import { classes } from '@/utils/classes';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { DeviceVideo } from '@/components/ui/device-video';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { designAssets } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';

import { useProjects } from '@/hooks/use-projects';
import type { CaptionStyle } from '@/types/project';

export default function CaptionsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, currentCaptions, currentCaptionStyle, saveCaptions } = useProjects();
  const [captions, setCaptions] = useState(reference ? transcript : (currentCaptions ?? []));
  const [preset, setPreset] = useState<CaptionStyle>(
    reference ? 'Highlight' : (currentCaptionStyle ?? 'Clean'),
  );
  const [selected, setSelected] = useState(reference ? 'highlight' : captions[0]?.id);
  const [tab, setTab] = useState<Tab>('Transcript');
  const current = captions.find((caption) => caption.id === selected);
  const clip = active?.clips.find((item) => item.role === 'Main') ?? active?.clips[0];

  function done() {
    if (!reference) saveCaptions(captions, preset);
    router.dismissTo({ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} });
  }

  return (
    <Screen keyboard footer={<Action label="Save captions" onPress={done} />}>
      <ScreenHeader
        title="Captions"
        subtitle={reference ? 'English · Auto-detected' : undefined}
        trailing={
          <Pressable accessibilityRole="button" onPress={done}>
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
              reference ? designAssets.creatorPortrait : clip?.uri ? { uri: clip.uri } : undefined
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
            current.text === transcript[1]?.text &&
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
              >
                {current.text}
              </Copy>
            )}
          </Glass>
        ) : null}
      </Glass>
      <Glass className="flex-row p-[3px] gap-1 rounded-surface my-2">
        {tabs.map((item) => (
          <Pressable
            className={classes(
              'flex-1 min-h-[30px] items-center justify-center rounded-[7px]',
              item === tab && 'bg-divider',
            )}
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === tab }}
            onPress={() => setTab(item)}
          >
            <Copy className={classes(item === tab ? 'text-ink' : 'text-secondary')} variant="small">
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
                  className={classes(selected === caption.id ? 'text-primary' : 'text-secondary')}
                  variant="caption"
                >
                  {caption.timestamp}
                </Copy>
              </Pressable>
              <TextInput
                className="flex-1 font-control text-ink text-[13px] py-2"
                accessibilityLabel={`Caption at ${caption.timestamp}`}
                value={caption.text}
                multiline
                onFocus={() => setSelected(caption.id)}
                onChangeText={(text) =>
                  setCaptions((items) =>
                    items.map((item) => (item.id === caption.id ? { ...item, text } : item)),
                  )
                }
              />
            </Row>
          ))}
          {!reference ? (
            <Action
              label="Add caption"
              kind="secondary"
              icon="plus"
              onPress={() => {
                const id = `caption-${Date.now()}`;
                setCaptions((items) => [...items, { id, timestamp: '00:00', text: '' }]);
                setSelected(id);
              }}
            />
          ) : null}
        </View>
      ) : null}
      <SectionTitle>Style presets</SectionTitle>
      <Row className="items-stretch">
        {presets.map((item) => (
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
              <Copy
                className={classes(item === preset ? 'text-primary' : 'text-ink')}
                variant="heading"
              >
                Aa
              </Copy>
              <Copy
                className={classes(item === preset ? 'text-primary' : 'text-secondary')}
                variant="caption"
              >
                {item}
              </Copy>
            </Glass>
          </Pressable>
        ))}
      </Row>
    </Screen>
  );
}
