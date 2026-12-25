import { FIELDS, MODES } from '@/features/export/constants/export-options';
import { classes } from '@/utils/classes';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Pill } from '@/components/ui/pill';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ChoiceSheet } from '@/components/ui/choice-sheet';
import { SettingsRow } from '@/components/ui/settings-row';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { COLORS } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { buildExportFilename } from '@/utils/project-operations';
import { useProjects } from '@/hooks/use-projects';
import type { ExportOptions } from '@/types/project';

export default function ExportSettingsScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active, preferences, saveProjectExportConfig } = useProjects();
  const project = reference ? REFERENCE_PROJECT : active;
  const initialOutput: ExportOptions = {
    ...(project?.exportConfig ?? preferences.export),
    quality: (project?.exportConfig ?? preferences.export).quality ?? 'High',
  };
  const [output, setOutput] = useState<ExportOptions>(initialOutput);
  const [showUnavailable, setShowUnavailable] = useState(false);
  const [field, setField] = useState<(typeof FIELDS)[number]>();
  const outputFilename = buildExportFilename(project?.name ?? 'Cutflow video', output.fileType);

  function applyOutput(next: ExportOptions) {
    const withFilename: ExportOptions = {
      ...next,
      filename: buildExportFilename(project?.name ?? 'Cutflow video', next.fileType),
    };
    setOutput(withFilename);
    if (!reference && active) saveProjectExportConfig(withFilename);
  }

  function render() {
    if (reference) {
      router.push({
        pathname: '/export',
        params: {
          reference: 'v3',
          resolution: output.resolution,
          fileType: output.fileType,
          mode: output.mode,
          frameRate: output.frameRate,
        },
      });
    } else setShowUnavailable(true);
  }

  return (
    <Screen
      footer={
        <>
          {showUnavailable ? (
            <WorkflowNotice title="Rendering unavailable">
              Video rendering is not connected in this version. Your original media stays in your
              project.
            </WorkflowNotice>
          ) : null}
          <Action label="Render & export" onPress={render} disabled={!project} />
        </>
      }
    >
      <ScreenHeader
        title="Export video"
        subtitle={project?.name}
        backFallback={{ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} }}
      />
      <Glass className="flex-row items-center gap-3 min-h-[150px] p-2 mb-3 rounded-panel">
        <MediaImage
          className="w-[29%] aspect-[0.74]"
          source={reference ? DESIGN_ASSETS.creatorPortrait : undefined}
        />
        <View className="flex-1 gap-[5px]">
          <Copy variant="heading">{project?.name ?? 'Your project'}</Copy>
          <Copy className="text-secondary" variant="small">
            {reference ? '01:43' : durationLabel(projectDuration(project?.clips ?? []))} ·{' '}
            {output.ratio === '9:16'
              ? 'Vertical video'
              : output.ratio === '16:9'
                ? 'Horizontal video'
                : 'Square video'}
          </Copy>
          {reference ? (
            <Pill className="self-start my-[3px]" label="20s removed" mood="success" />
          ) : null}
          <Copy className="text-secondary" variant="caption">
            Estimated output · {outputFilename}
          </Copy>
        </View>
      </Glass>
      <SectionTitle>Video settings</SectionTitle>
      {FIELDS.map((item, index) => (
        <SettingsRow
          key={item.key}
          label={item.label}
          value={output[item.key] ?? 'High'}
          onPress={() => setField(item)}
          last={index === FIELDS.length - 1}
        />
      ))}
      <View className="gap-2 mt-3">
        <SectionTitle>Rendering mode</SectionTitle>
        {MODES.map(({ name, detail }) => {
          const selected = name === output.mode;
          return (
            <Pressable
              accessibilityRole="radio"
              aria-checked={selected}
              key={name}
              onPress={() => applyOutput({ ...output, mode: name })}
            >
              <Glass
                className={classes(
                  'flex-row items-center p-2 gap-3 rounded-surface min-h-[59px]',
                  selected && 'border-primary bg-lavender',
                )}
              >
                <View
                  className={classes(
                    'w-7 h-7 items-center justify-center rounded-pill bg-muted-surface',
                    selected && 'bg-primary',
                  )}
                >
                  <Icon
                    name={selected ? 'check' : 'contrast'}
                    color={selected ? COLORS.white : COLORS.secondary}
                    size={selected ? 21 : 11}
                  />
                </View>
                <View className="flex-1 gap-[2px]">
                  <Copy variant="label">{name}</Copy>
                  <Copy className="text-secondary" variant="caption">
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
          selected={output[field.key] ?? 'High'}
          onChange={(value) => applyOutput({ ...output, [field.key]: value })}
          onClose={() => setField(undefined)}
        />
      ) : null}
    </Screen>
  );
}
