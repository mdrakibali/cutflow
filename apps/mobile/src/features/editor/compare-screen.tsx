import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import {
  Action,
  Copy,
  Glass,
  Pill,
  PressableText,
  Row,
  SectionTitle,
} from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';
import { useProjects } from '@/stores/project-store';

const cuts = [
  { title: 'Repeated take', time: '00:12 — 00:22', type: 'Retake', seconds: 10 },
  { title: 'Long pause', time: '00:36 — 00:43', type: 'Silence', seconds: 7 },
  { title: 'Filler words', time: '00:51 — 00:54', type: 'Filler', seconds: 3 },
];

export function CompareScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active } = useProjects();
  const [restored, setRestored] = useState<string[]>([]);
  const [preview, setPreview] = useState('Edited');
  const visibleCuts = reference ? cuts : [];
  const remaining = visibleCuts.filter((cut) => !restored.includes(cut.title));
  const saved = remaining.reduce((total, cut) => total + cut.seconds, 0);
  function done() {
    router.dismissTo({ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} });
  }
  return (
    <Screen
      footer={
        <Action
          label={
            reference && remaining.length
              ? `Apply ${remaining.length} ${remaining.length === 1 ? 'cut' : 'cuts'}`
              : 'Done'
          }
          onPress={done}
        />
      }
    >
      <ScreenHeader
        title="Review AI cuts"
        subtitle={reference ? referenceProject.name : active?.name}
        trailing={
          <Pressable accessibilityRole="button" onPress={done}>
            <Glass style={styles.done}>
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      {reference ? (
        <Row style={styles.previews}>
          {[
            { label: 'Original', source: designAssets.creatorWide, time: '02:03' },
            { label: 'Edited', source: designAssets.creatorPortrait, time: '01:43' },
          ].map(({ label, source, time }) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: preview === label }}
              onPress={() => setPreview(label)}
              style={styles.preview}
            >
              <MediaImage source={source} style={styles.image} duration={time} />
              <Row style={styles.between}>
                <Copy variant="small" color={preview === label ? colors.primary : colors.secondary}>
                  {label}
                </Copy>
                <Icon name="play" color={preview === label ? colors.primary : colors.secondary} />
              </Row>
            </Pressable>
          ))}
        </Row>
      ) : null}
      <Row style={styles.summary}>
        <Copy variant="title">{reference ? `${saved}s shorter` : 'No AI cuts to review'}</Copy>
        {reference ? <Pill label={`${remaining.length} edits`} /> : null}
      </Row>
      {reference ? (
        <>
          <SectionTitle
            detail={
              <PressableText
                label="Restore all"
                onPress={() => setRestored(cuts.map((cut) => cut.title))}
              />
            }
          >
            Suggested cuts
          </SectionTitle>
          {visibleCuts.map((cut) => {
            const isRestored = restored.includes(cut.title);
            return (
              <Glass key={cut.title} style={styles.cut}>
                <Row style={styles.between}>
                  <Copy variant="label">{cut.title}</Copy>
                  <Copy variant="label" color={isRestored ? colors.success : colors.error}>
                    {isRestored ? 'Restored' : `−${cut.seconds}s`}
                  </Copy>
                </Row>
                <Copy variant="caption" color={colors.secondary}>
                  {cut.time}
                </Copy>
                <Row style={styles.between}>
                  <Pill label={cut.type} mood="neutral" style={styles.kind} />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      setRestored((previous) =>
                        isRestored
                          ? previous.filter((title) => title !== cut.title)
                          : [...previous, cut.title],
                      )
                    }
                    style={styles.restore}
                  >
                    <Copy variant="small" color={colors.primary}>
                      {isRestored ? 'Remove cut' : 'Restore'}
                    </Copy>
                  </Pressable>
                </Row>
              </Glass>
            );
          })}
        </>
      ) : (
        <View style={styles.empty}>
          <Copy color={colors.secondary}>
            Suggested cuts appear after footage has been analyzed.
          </Copy>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  previews: { alignItems: 'flex-start', gap: space.md, marginBottom: space.xl },
  preview: { flex: 1, gap: 5 },
  image: { aspectRatio: 1.54, borderRadius: radius.md },
  between: { justifyContent: 'space-between' },
  summary: { justifyContent: 'space-between', marginBottom: space.xl },
  done: { paddingHorizontal: space.gutter, paddingVertical: space.sm, borderRadius: radius.md },
  cut: {
    padding: space.md,
    gap: 3,
    minHeight: 100,
    borderRadius: radius.panel,
    marginBottom: space.md,
  },
  kind: { backgroundColor: colors.line },
  restore: {
    minWidth: 95,
    minHeight: 33,
    borderRadius: 9,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: { paddingVertical: space.lg },
});
