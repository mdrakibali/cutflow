import { EDITS, OPTIONS } from '@/features/processing/constants/analysis-options';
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
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { ProjectSummary } from '@/components/ui/project-summary';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';

import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';

export default function AutoEditsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active } = useProjects();
  const project = reference ? REFERENCE_PROJECT : active;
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
  const [option, setOption] = useState<(typeof OPTIONS)[number]>();
  const [showUnavailable, setShowUnavailable] = useState(false);
  const count = project?.clips.length ?? 0;
  return (
    <Screen
      footer={
        <>
          <Action
            label="Analyze footage"
            disabled={!count}
            onPress={() => {
              if (reference) router.push({ pathname: '/analysis', params: { reference: 'v3' } });
              else setShowUnavailable(true);
            }}
          />
          {showUnavailable ? (
            <WorkflowNotice title="Analysis unavailable">
              AI processing is not connected. Your footage is still available in the project.
            </WorkflowNotice>
          ) : (
            <Copy className="text-secondary text-center" variant="caption">
              Original source videos stay unchanged
            </Copy>
          )}
        </>
      }
    >
      <ScreenHeader
        title="AI clean up"
        subtitle={project?.name}
        backFallback={{ pathname: '/clip-order', params: reference ? { reference: 'v3' } : {} }}
      />
      <ProjectSummary
        title={`${count} clips ready`}
        subtitle={`${durationLabel(projectDuration(project?.clips ?? []))} · Audio-first analysis`}
        media={reference ? DESIGN_ASSETS.creatorWide : undefined}
      />
      <Copy className="mt-[6px] mb-1" variant="heading" accessibilityRole="header">
        AI editing preferences
      </Copy>
      {EDITS.map(({ key, label, subtitle }, index) => (
        <SettingsRow
          key={key}
          label={label}
          subtitle={subtitle}
          last={index === EDITS.length - 1}
          trailing={
            <Toggle
              label={label}
              value={enabled[key]}
              onChange={(value) => setEnabled((current) => ({ ...current, [key]: value }))}
            />
          }
        />
      ))}
      <View className="mt-2">
        <SectionTitle>Analysis options</SectionTitle>
      </View>
      {OPTIONS.map((item, index) => (
        <SettingsRow
          key={item.key}
          label={item.label}
          value={values[item.key]}
          onPress={() => setOption(item)}
          last={index === OPTIONS.length - 1}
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
