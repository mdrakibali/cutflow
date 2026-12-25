import { classes } from '@/utils/classes';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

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
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/constants/design-tokens';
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
      <Glass className="flex-row items-center gap-3 min-h-[150px] p-2 mb-3 rounded-panel" >
        <MediaImage className="w-[29%] aspect-[0.74]"
          source={reference ? designAssets.creatorPortrait : undefined}
          
        />
        <View className="flex-1 gap-[5px]" >
          <Copy variant="heading">{project?.name ?? 'Your project'}</Copy>
          <Copy className="text-secondary" variant="small" >
            {reference ? '01:43' : durationLabel(projectDuration(project?.clips ?? []))} ·{' '}
            {output.ratio === '9:16'
              ? 'Vertical video'
              : output.ratio === '16:9'
                ? 'Horizontal video'
                : 'Square video'}
          </Copy>
          {reference ? <Pill className="self-start my-[3px]" label="20s removed" mood="success"  /> : null}
          <Copy className="text-secondary" variant="caption" >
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
      <View className="gap-2 mt-3" >
        <SectionTitle>Rendering mode</SectionTitle>
        {modes.map(({ name, detail }) => {
          const selected = name === output.mode;
          return (
            <Pressable
              accessibilityRole="radio"
              aria-checked={selected}
              key={name}
              onPress={() => setOutput((value) => ({ ...value, mode: name }))}
            >
              <Glass className={classes('flex-row items-center p-2 gap-3 rounded-surface min-h-[59px]', selected && 'border-primary bg-lavender')} >
                <View className={classes('w-7 h-7 items-center justify-center rounded-pill bg-divider', selected && 'bg-primary')} >
                  <Icon
                    name={selected ? 'check' : 'contrast'}
                    color={selected ? colors.white : colors.secondary}
                    size={selected ? 21 : 11}
                  />
                </View>
                <View className="flex-1 gap-[2px]" >
                  <Copy variant="label">{name}</Copy>
                  <Copy className="text-secondary" variant="caption" >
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


