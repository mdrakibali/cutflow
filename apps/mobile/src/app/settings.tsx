import type { PreferenceKey } from '@/features/settings/types/preferences';
import { PREFERENCE_CHOICES } from '@/features/settings/constants/preference-choices';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ChoiceSheet } from '@/components/ui/choice-sheet';
import { SettingsRow } from '@/components/ui/settings-row';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { useDesignReference } from '@/hooks/use-design-reference';

import { useProjects } from '@/hooks/use-projects';

export default function SettingsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { preferences, updatePreferences } = useProjects();
  const [choice, setChoice] = useState<PreferenceKey>();
  const [permissionsHelp, setPermissionsHelp] = useState(false);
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
    setPermissionsHelp(false);
    try {
      await Linking.openSettings();
    } catch {
      setPermissionsHelp(true);
    }
  }

  return (
    <Screen>
      <ScreenHeader title="Settings" />
      <SectionTitle className="text-[20px] leading-[25px]">Preferences</SectionTitle>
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
      <View className="mt-4">
        <SectionTitle className="text-[20px] leading-[25px]">AI & privacy</SectionTitle>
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
      {permissionsHelp ? (
        <WorkflowNotice title="Media permissions">
          Manage Cutflow’s photo and video permissions in your device settings.
        </WorkflowNotice>
      ) : null}
      <View className="mt-4">
        <WorkflowNotice title="Original footage stays unchanged">
          Cloud processing requires your selection.
        </WorkflowNotice>
      </View>
      {choice ? (
        <ChoiceSheet
          title={PREFERENCE_CHOICES[choice].title}
          choices={PREFERENCE_CHOICES[choice].choices}
          selected={selected[choice]}
          onChange={update}
          onClose={() => setChoice(undefined)}
        />
      ) : null}
    </Screen>
  );
}
