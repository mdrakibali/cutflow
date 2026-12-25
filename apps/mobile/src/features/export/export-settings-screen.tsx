import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import { Action, Copy, Glass, Pill, SectionTitle } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { ChoiceSheet, SettingsRow } from '@/components/ui/settings-row';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';

const fields = [
  { label: 'Resolution', key: 'resolution', choices: ['720p', '1080p', '4K'] },
  { label: 'Aspect ratio', key: 'ratio', choices: ['9:16', '16:9', '1:1'] },
  { label: 'Frame rate', key: 'frameRate', choices: ['24 fps', '30 fps', '60 fps'] },
  { label: 'File type', key: 'fileType', choices: ['MP4', 'MOV'] },
] as const;

const modes = [
  { name: 'On-device', detail: 'Recommended · Original files stay local' },
  { name: 'Cloud', detail: 'For complex or larger edits' },
] as const;

export function ExportSettingsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, preferences } = useProjects();
  const project = reference ? referenceProject : active;
  const [output, setOutput] = useState(preferences.export);
  const [field, setField] = useState<(typeof fields)[number]>();

  function render() {
    if (reference) {
      router.push({
        pathname: '/export',
        params: {
          reference: 'v3',
          resolution: output.resolution,
          fileType: output.fileType,
          mode: output.mode,
        },
      });
    } else
      Alert.alert(
        'Rendering unavailable',
        'Video rendering is not connected in this version. Your original media stays in your project.',
      );
  }

  return (
    <Screen footer={<Action label="Render & export" onPress={render} disabled={!project} />}>
      <ScreenHeader title="Export video" subtitle={project?.name} />
      <Glass style={styles.project}>
        <MediaImage
          source={reference ? designAssets.creatorPortrait : undefined}
          style={styles.thumbnail}
        />
        <View style={styles.projectCopy}>
          <Copy variant="heading">{project?.name ?? 'Your project'}</Copy>
          <Copy variant="small" color={colors.secondary}>
            {reference ? '01:43' : durationLabel(projectDuration(project?.clips ?? []))} ·{' '}
            {output.ratio === '9:16'
              ? 'Vertical video'
              : output.ratio === '16:9'
                ? 'Horizontal video'
                : 'Square video'}
          </Copy>
          {reference ? <Pill label="20s removed" mood="success" style={styles.pill} /> : null}
          <Copy variant="caption" color={colors.secondary}>
            Estimated output · {output.fileType}
          </Copy>
        </View>
      </Glass>
      <SectionTitle>Video settings</SectionTitle>
      {fields.map((item, index) => (
        <SettingsRow
          key={item.key}
          label={item.label}
          value={output[item.key]}
          onPress={() => setField(item)}
          last={index === fields.length - 1}
        />
      ))}
      <View style={styles.modes}>
        <SectionTitle>Rendering mode</SectionTitle>
        {modes.map(({ name, detail }) => {
          const selected = name === output.mode;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              key={name}
              onPress={() => setOutput((value) => ({ ...value, mode: name }))}
            >
              <Glass style={[styles.mode, selected && styles.selectedMode]}>
                <View style={[styles.radio, selected && styles.selectedRadio]}>
                  <Icon
                    name={selected ? 'check' : 'contrast'}
                    color={selected ? colors.white : colors.secondary}
                    size={selected ? 21 : 11}
                  />
                </View>
                <View style={styles.copy}>
                  <Copy variant="label">{name}</Copy>
                  <Copy variant="caption" color={colors.secondary}>
                    {detail}
                  </Copy>
                </View>
              </Glass>
            </Pressable>
          );
        })}
      </View>
      {field ? (
        <ChoiceSheet
          title={field.label}
          choices={field.choices}
          selected={output[field.key]}
          onChange={(value) => setOutput((state) => ({ ...state, [field.key]: value }))}
          onClose={() => setField(undefined)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  project: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 150,
    padding: space.sm,
    marginBottom: space.md,
    borderRadius: radius.panel,
  },
  thumbnail: { width: '29%', aspectRatio: 0.74 },
  projectCopy: { flex: 1, gap: 5 },
  pill: { alignSelf: 'flex-start', marginVertical: 3 },
  modes: { gap: space.sm, marginTop: space.md },
  mode: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.sm,
    gap: space.md,
    borderRadius: radius.md,
    minHeight: 59,
  },
  selectedMode: { borderColor: colors.primary, backgroundColor: colors.lavender },
  radio: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.line,
  },
  selectedRadio: { backgroundColor: colors.primary },
  copy: { flex: 1, gap: 2 },
});
