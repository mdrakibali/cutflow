import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Action, Copy, Glass, Row, SectionTitle } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { ProjectSummary } from '@/components/ui/workflow';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';

const providers = [
  { id: 'groq', name: 'Groq · Whisper V3 Turbo', description: 'Speech-to-text' },
  { id: 'scribe', name: 'ElevenLabs · Scribe', description: 'Speech-to-text' },
  { id: 'gemini', name: 'Gemini', description: 'Video understanding' },
];
const metrics = [
  { label: 'Latency', unit: 'seconds' },
  { label: 'Accuracy', unit: 'WER %' },
  { label: 'API cost', unit: 'USD/job' },
];

export function AiModelsScreen() {
  const reference = useDesignReference();
  const { active, projects } = useProjects();
  const project = reference ? referenceProject : (active ?? projects[0]);
  const [selected, setSelected] = useState(['groq', 'scribe']);

  return (
    <Screen
      footer={
        <Action
          label="Run comparison"
          disabled={!project || !selected.length}
          onPress={() =>
            Alert.alert(
              'Comparison unavailable',
              'Model benchmarks require a processing service and a reference transcript.',
            )
          }
        />
      }
    >
      <ScreenHeader title="Model comparison" subtitle="Choose your AI models" />
      <ProjectSummary
        title={project?.name ?? 'Choose an input video'}
        subtitle={
          project
            ? `${durationLabel(projectDuration(project.clips))} · Same input file`
            : 'Import footage to use in a comparison'
        }
        media={reference ? designAssets.creatorWide : undefined}
      >
        <Copy variant="caption" color={colors.primary}>
          Reference transcript needed
        </Copy>
      </ProjectSummary>
      <View style={styles.providers}>
        <SectionTitle>Choose providers</SectionTitle>
        {providers.map((provider) => {
          const checked = selected.includes(provider.id);
          return (
            <Pressable
              key={provider.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              onPress={() =>
                setSelected((ids) =>
                  checked ? ids.filter((id) => id !== provider.id) : [...ids, provider.id],
                )
              }
              style={styles.provider}
            >
              <View style={[styles.check, checked && styles.checked]}>
                <Icon
                  name={checked ? 'check' : 'contrast'}
                  color={checked ? colors.white : colors.secondary}
                  size={checked ? 20 : 10}
                />
              </View>
              <View style={styles.providerCopy}>
                <Copy variant="label">{provider.name}</Copy>
                <Copy variant="caption" color={colors.secondary}>
                  {provider.description}
                </Copy>
              </View>
            </Pressable>
          );
        })}
      </View>
      <SectionTitle>Comparison metrics</SectionTitle>
      <Row style={styles.metrics}>
        {metrics.map(({ label, unit }) => (
          <Glass key={label} style={styles.metric}>
            <Copy variant="caption" color={colors.secondary}>
              {label}
            </Copy>
            <Copy variant="section">—</Copy>
            <Copy variant="caption" color={colors.secondary}>
              {unit}
            </Copy>
          </Glass>
        ))}
      </Row>
      <Copy variant="small" color={colors.secondary}>
        Choose models and compare speed, accuracy and API cost.
      </Copy>
    </Screen>
  );
}

const styles = StyleSheet.create({
  providers: { marginTop: space.lg, marginBottom: space.lg },
  provider: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 86,
    gap: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  providerCopy: { gap: 3, flex: 1 },
  check: {
    width: 29,
    height: 29,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.line,
  },
  checked: { backgroundColor: colors.primary },
  metrics: { alignItems: 'stretch', marginBottom: space.sm },
  metric: { flex: 1, minHeight: 75, gap: 4, padding: space.sm, borderRadius: radius.md },
});
