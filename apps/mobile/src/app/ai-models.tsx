import { PROVIDERS, METRICS } from '@/features/settings/constants/model-options';
import { classes } from '@/utils/classes';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { ProjectSummary } from '@/components/ui/project-summary';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { COLORS } from '@/constants/design-tokens';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { useProjects } from '@/hooks/use-projects';

export default function AiModelsScreen() {
  const [showUnavailable, setShowUnavailable] = useState(false);
  const reference = useDesignReference();
  const { active, projects } = useProjects();
  const project = reference ? REFERENCE_PROJECT : (active ?? projects[0]);
  const [selected, setSelected] = useState(['groq', 'scribe']);

  return (
    <Screen
      footer={
        <Action
          label="Run comparison"
          disabled={!project || !selected.length}
          onPress={() => setShowUnavailable(true)}
        />
      }
    >
      <ScreenHeader
        title="Model comparison"
        subtitle="Choose your AI models"
        backFallback="/settings"
      />
      <ProjectSummary
        title={project?.name ?? 'Choose an input video'}
        subtitle={
          project
            ? `${durationLabel(projectDuration(project.clips))} · Same input file`
            : 'Import footage to use in a comparison'
        }
        media={reference ? DESIGN_ASSETS.creatorWide : undefined}
      >
        <Copy className="text-primary" variant="caption">
          Reference transcript needed
        </Copy>
      </ProjectSummary>
      <View className="mt-4 mb-4">
        <SectionTitle>Choose providers</SectionTitle>
        {PROVIDERS.map((provider) => {
          const checked = selected.includes(provider.id);
          return (
            <Pressable
              className="flex-row items-center min-h-[86px] gap-3 border-b border-b-divider"
              key={provider.id}
              accessibilityRole="checkbox"
              aria-checked={checked}
              onPress={() =>
                setSelected((ids) =>
                  checked ? ids.filter((id) => id !== provider.id) : [...ids, provider.id],
                )
              }
            >
              <View
                className={classes(
                  'w-[29px] h-[29px] rounded-[8px] items-center justify-center bg-muted-surface',
                  checked && 'bg-primary',
                )}
              >
                <Icon
                  name={checked ? 'check' : 'contrast'}
                  color={checked ? COLORS.white : COLORS.secondary}
                  size={checked ? 20 : 10}
                />
              </View>
              <View className="gap-[3px] flex-1">
                <Copy variant="label">{provider.name}</Copy>
                <Copy className="text-secondary" variant="caption">
                  {provider.description}
                </Copy>
              </View>
            </Pressable>
          );
        })}
      </View>
      <SectionTitle>Comparison metrics</SectionTitle>
      <Row className="items-stretch mb-2">
        {METRICS.map(({ label, unit }) => (
          <Glass className="flex-1 min-h-[75px] gap-1 p-2 rounded-surface" key={label}>
            <Copy className="text-secondary" variant="caption">
              {label}
            </Copy>
            <Copy variant="section">—</Copy>
            <Copy className="text-secondary" variant="caption">
              {unit}
            </Copy>
          </Glass>
        ))}
      </Row>
      {showUnavailable ? (
        <WorkflowNotice title="Comparison unavailable">
          Model benchmarks require a processing service and a reference transcript.
        </WorkflowNotice>
      ) : (
        <Copy className="text-secondary" variant="small">
          Choose models and compare speed, accuracy and API cost.
        </Copy>
      )}
    </Screen>
  );
}
