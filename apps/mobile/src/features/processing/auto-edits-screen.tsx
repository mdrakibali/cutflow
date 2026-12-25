import { edits, options } from '@/features/processing/constants/analysis-options';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { SectionTitle } from '@/components/ui/section-title';
import { Toggle } from '@/components/ui/toggle';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ChoiceSheet } from '@/components/ui/choice-sheet';
import { SettingsRow } from '@/components/ui/settings-row';
import { ProjectSummary } from '@/components/ui/project-summary';
import { designAssets } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { referenceProject } from '@/data/reference-project';
import { colors, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';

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
          <Copy className="text-secondary text-center" variant="caption"  >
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
      <Copy className="mt-[6px] mb-1" variant="heading" accessibilityRole="header" >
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
      <View className="mt-2" >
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


