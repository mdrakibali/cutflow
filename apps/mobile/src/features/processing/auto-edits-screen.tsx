import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Action, Copy, SectionTitle, Toggle } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { ChoiceSheet, SettingsRow } from '@/components/ui/settings-row';
import { ProjectSummary } from '@/components/ui/workflow';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, space } from '@/config/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';

const edits = [
  { key: 'silence', label: 'Silence', subtitle: 'Long pauses and dead air' },
  { key: 'retakes', label: 'Retakes', subtitle: 'Repeated lines and false starts' },
  { key: 'fillers', label: 'Filler words', subtitle: 'Um, uh, and repeated fillers' },
  { key: 'captions', label: 'Auto captions', subtitle: 'Generate an editable transcript' },
] as const;
const options = [
  { key: 'language', label: 'Language', choices: ['Auto-detect', 'English', 'Bangla', 'Spanish'] },
  { key: 'model', label: 'Speech model', choices: ['Whisper V3 Turbo', 'ElevenLabs · Scribe'] },
  { key: 'strength', label: 'Cut strength', choices: ['Gentle', 'Balanced', 'Strong'] },
] as const;

export function AutoEditsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active } = useProjects();
  const project = reference ? referenceProject : active;
  const [enabled, setEnabled] = useState({
    silence: true,
    retakes: true,
    fillers: true,
    captions: true,
  });
  const [values, setValues] = useState({
    language: 'Auto-detect',
    model: 'Whisper V3 Turbo',
    strength: 'Balanced',
  });
  const [option, setOption] = useState<(typeof options)[number]>();
  const count = project?.clips.length ?? 0;
  return (
    <Screen
      footer={
        <>
          <Action
            label="Analyze footage"
            disabled={!count}
            onPress={() =>
              router.push({
                pathname: '/analysis',
                params: reference ? { reference: 'v3' } : { state: 'interrupted' },
              })
            }
          />
          <Copy variant="caption" color={colors.secondary} style={styles.center}>
            Original source videos stay unchanged
          </Copy>
        </>
      }
    >
      <ScreenHeader title="AI clean up" subtitle={project?.name} />
      <ProjectSummary
        title={`${count} clips ready`}
        subtitle={`${durationLabel(projectDuration(project?.clips ?? []))} · Audio-first analysis`}
        media={reference ? designAssets.creatorWide : undefined}
      />
      <Copy variant="heading" accessibilityRole="header" style={styles.heading}>
        AI editing preferences
      </Copy>
      {edits.map(({ key, label, subtitle }, index) => (
        <SettingsRow
          key={key}
          label={label}
          subtitle={subtitle}
          last={index === edits.length - 1}
          trailing={
            <Toggle
              label={label}
              value={enabled[key]}
              onChange={(value) => setEnabled((current) => ({ ...current, [key]: value }))}
            />
          }
        />
      ))}
      <View style={styles.section}>
        <SectionTitle>Analysis options</SectionTitle>
      </View>
      {options.map((item, index) => (
        <SettingsRow
          key={item.key}
          label={item.label}
          value={values[item.key]}
          onPress={() => setOption(item)}
          last={index === options.length - 1}
        />
      ))}
      {option ? (
        <ChoiceSheet
          title={option.label}
          choices={option.choices}
          selected={values[option.key]}
          onClose={() => setOption(undefined)}
          onChange={(value) => setValues((current) => ({ ...current, [option.key]: value }))}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  heading: { marginTop: space.xs, marginBottom: space.xxs },
  section: { marginTop: space.sm },
});
