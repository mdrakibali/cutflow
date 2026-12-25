import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { SectionTitle } from '@/components/ui/primitives';
import { Screen, ScreenHeader } from '@/components/ui/screen';
import { ChoiceSheet, SettingsRow } from '@/components/ui/settings-row';
import { WorkflowNotice } from '@/components/ui/workflow';
import { useDesignReference } from '@/config/design-reference';
import { space } from '@/config/design-tokens';
import { useProjects } from '@/stores/project-store';

const preferenceChoices = {
  language: { title: 'App language', choices: ['English'] },
  captions: { title: 'Caption language', choices: ['Auto', 'English', 'Bangla', 'Spanish'] },
  export: {
    title: 'Default export',
    choices: ['720p · MP4 · 30 fps', '1080p · MP4 · 30 fps', '4K · MP4 · 30 fps'],
  },
  rendering: { title: 'Rendering mode', choices: ['On-device', 'Cloud'] },
} as const;
type PreferenceKey = keyof typeof preferenceChoices;

export function SettingsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { preferences, updatePreferences } = useProjects();
  const [choice, setChoice] = useState<PreferenceKey>();
  const output = preferences.export;
  const exportLabel = `${output.resolution} · ${output.fileType} · ${output.frameRate}`;
  const selected = {
    language: preferences.language,
    captions: preferences.captions,
    export: exportLabel,
    rendering: output.mode,
  };

  function update(choiceValue: string) {
    if (choice === 'language' || choice === 'captions')
      updatePreferences({ ...preferences, [choice]: choiceValue });
    else if (choice === 'export')
      updatePreferences({
        ...preferences,
        export: {
          ...output,
          resolution: choiceValue.split(' · ')[0] ?? output.resolution,
          fileType: 'MP4',
          frameRate: '30 fps',
        },
      });
    else if (choice === 'rendering' && (choiceValue === 'On-device' || choiceValue === 'Cloud'))
      updatePreferences({ ...preferences, export: { ...output, mode: choiceValue } });
  }

  async function openPermissions() {
    try {
      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Media permissions',
        'Manage Cutflow’s photo and video permissions in your device settings.',
      );
    }
  }

  return (
    <Screen>
      <ScreenHeader title="Settings" />
      <SectionTitle style={styles.section}>Preferences</SectionTitle>
      <SettingsRow
        spacious
        icon="globe"
        label="App language"
        showChevron={false}
        subtitle="Interface language"
        value={preferences.language}
        onPress={() => setChoice('language')}
      />
      <SettingsRow
        spacious
        icon="film"
        label="Caption language"
        showChevron={false}
        subtitle="Auto-detect speech"
        value={preferences.captions}
        onPress={() => setChoice('captions')}
      />
      <SettingsRow
        spacious
        icon="download"
        label="Default export"
        subtitle={exportLabel}
        onPress={() => setChoice('export')}
      />
      <SettingsRow
        spacious
        icon="gear"
        label="Rendering mode"
        subtitle={
          output.mode === 'On-device' ? 'Prefer on-device rendering' : 'Prefer cloud rendering'
        }
        onPress={() => setChoice('rendering')}
        last
      />
      <View style={styles.privacy}>
        <SectionTitle style={styles.section}>AI & privacy</SectionTitle>
      </View>
      <SettingsRow
        spacious
        icon="scissors"
        label="AI models"
        subtitle="Compare models and processing cost"
        onPress={() =>
          router.push({ pathname: '/ai-models', params: reference ? { reference: 'v3' } : {} })
        }
      />
      <SettingsRow
        spacious
        icon="shield"
        label="Media permissions"
        subtitle="Manage access to photos and videos"
        onPress={() => void openPermissions()}
        last
      />
      <View style={styles.notice}>
        <WorkflowNotice title="Original footage stays unchanged">
          Cloud processing requires your selection.
        </WorkflowNotice>
      </View>
      {choice ? (
        <ChoiceSheet
          title={preferenceChoices[choice].title}
          choices={preferenceChoices[choice].choices}
          selected={selected[choice]}
          onChange={update}
          onClose={() => setChoice(undefined)}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { fontSize: 20, lineHeight: 25 },
  privacy: { marginTop: space.lg },
  notice: { marginTop: space.lg },
});
