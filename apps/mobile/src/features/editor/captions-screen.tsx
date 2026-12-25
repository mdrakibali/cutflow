import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { DeviceVideo, MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, Row, SectionTitle } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { useDesignReference } from '@/config/design-reference';
import { colors, fonts, radius, space } from '@/config/design-tokens';
import { useProjects } from '@/stores/project-store';
import type { Caption, CaptionStyle } from '@/stores/project-store';

const transcript: Caption[] = [
  { id: 'intro', timestamp: '00:00', text: 'Today we’re exploring how AI works.' },
  { id: 'highlight', timestamp: '00:06', text: 'AI can help you edit faster.' },
  { id: 'start', timestamp: '00:13', text: 'Let’s start with the basics.' },
];
const presets: CaptionStyle[] = ['Clean', 'Highlight', 'Bold'];
const tabs = ['Transcript', 'Style'] as const;
type Tab = (typeof tabs)[number];

export function CaptionsScreen() {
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
            <Glass style={styles.done}>
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Glass style={styles.preview}>
        {clip?.uri && clip.kind !== 'image' ? (
          <DeviceVideo uri={clip.uri} style={styles.video} />
        ) : (
          <MediaImage
            source={
              reference ? designAssets.creatorPortrait : clip?.uri ? { uri: clip.uri } : undefined
            }
            style={styles.portrait}
          />
        )}
        {current?.text ? (
          <Glass frosted style={styles.caption}>
            {reference &&
            current.id === 'highlight' &&
            current.text === transcript[1]?.text &&
            preset === 'Highlight' ? (
              <>
                <Copy variant="label" style={styles.center}>
                  AI can help you
                </Copy>
                <Copy style={[styles.center, styles.highlight]} color={colors.primary}>
                  edit faster.
                </Copy>
              </>
            ) : (
              <Copy
                variant="label"
                color={preset === 'Highlight' ? colors.primary : colors.text}
                style={[styles.center, preset === 'Bold' && styles.highlight]}
              >
                {current.text}
              </Copy>
            )}
          </Glass>
        ) : null}
      </Glass>
      <Glass style={styles.segmented}>
        {tabs.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === tab }}
            onPress={() => setTab(item)}
            style={[styles.segment, item === tab && styles.activeSegment]}
          >
            <Copy variant="small" color={item === tab ? colors.text : colors.secondary}>
              {item}
            </Copy>
          </Pressable>
        ))}
      </Glass>
      {tab === 'Transcript' ? (
        <View style={styles.transcript}>
          {captions.map((caption) => (
            <Row
              key={caption.id}
              style={[styles.line, selected === caption.id && styles.selectedLine]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Show caption at ${caption.timestamp}`}
                onPress={() => setSelected(caption.id)}
              >
                <Copy
                  variant="caption"
                  color={selected === caption.id ? colors.primary : colors.secondary}
                >
                  {caption.timestamp}
                </Copy>
              </Pressable>
              <TextInput
                accessibilityLabel={`Caption at ${caption.timestamp}`}
                value={caption.text}
                multiline
                onFocus={() => setSelected(caption.id)}
                onChangeText={(text) =>
                  setCaptions((items) =>
                    items.map((item) => (item.id === caption.id ? { ...item, text } : item)),
                  )
                }
                style={styles.input}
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
      <Row style={styles.presets}>
        {presets.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="radio"
            accessibilityState={{ checked: item === preset }}
            onPress={() => setPreset(item)}
            style={styles.preset}
          >
            <Glass style={[styles.option, item === preset && styles.selectedOption]}>
              <Copy variant="heading" color={item === preset ? colors.primary : colors.text}>
                Aa
              </Copy>
              <Copy variant="caption" color={item === preset ? colors.primary : colors.secondary}>
                {item}
              </Copy>
            </Glass>
          </Pressable>
        ))}
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  done: { paddingHorizontal: space.lg, paddingVertical: space.sm, borderRadius: radius.md },
  preview: {
    aspectRatio: 1.6,
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: radius.panel,
  },
  video: { width: '100%', height: '100%', borderRadius: radius.panel },
  portrait: { height: '100%', aspectRatio: 0.75, borderRadius: 0 },
  caption: {
    position: 'absolute',
    bottom: space.lg,
    minWidth: '58%',
    maxWidth: '82%',
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: 10,
  },
  center: { textAlign: 'center' },
  highlight: { fontFamily: fonts.bold, fontSize: 16 },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    gap: 4,
    borderRadius: radius.md,
    marginVertical: space.sm,
  },
  segment: {
    flex: 1,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
  },
  activeSegment: { backgroundColor: colors.line },
  transcript: { gap: space.sm, marginBottom: space.lg },
  line: { minHeight: 46, borderRadius: radius.sm, paddingHorizontal: 8, gap: space.md },
  selectedLine: { backgroundColor: colors.lavender },
  input: {
    flex: 1,
    fontFamily: fonts.medium,
    color: colors.text,
    fontSize: 13,
    paddingVertical: space.sm,
  },
  presets: { alignItems: 'stretch' },
  preset: { flex: 1 },
  option: {
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: radius.md,
  },
  selectedOption: {
    backgroundColor: colors.lavender,
    borderColor: colors.primary,
    borderWidth: 1.5,
  },
});
