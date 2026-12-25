import { CUTS } from '@/features/editor/data/reference-cuts';

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Pill } from '@/components/ui/pill';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { COLORS } from '@/constants/design-tokens';
import { useProjects } from '@/hooks/use-projects';

export default function CompareScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active } = useProjects();
  const [restored, setRestored] = useState<string[]>([]);
  const [preview, setPreview] = useState('Edited');
  const visibleCuts = reference ? CUTS : [];
  const remaining = visibleCuts.filter((cut) => !restored.includes(cut.title));
  const saved = remaining.reduce((total, cut) => total + cut.seconds, 0);
  function done() {
    router.dismissTo({ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} });
  }
  return (
    <Screen
      footer={
        <Action
          label={
            reference && remaining.length
              ? `Apply ${remaining.length} ${remaining.length === 1 ? 'cut' : 'cuts'}`
              : 'Done'
          }
          onPress={done}
        />
      }
    >
      <ScreenHeader
        title="Review AI cuts"
        subtitle={reference ? REFERENCE_PROJECT.name : active?.name}
        backFallback={{ pathname: '/timeline', params: reference ? { reference: 'v3' } : {} }}
        trailing={
          <Pressable accessibilityRole="button" onPress={done} hitSlop={7}>
            <Glass className="px-5 py-2 rounded-surface">
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      {reference ? (
        <Row className="items-start gap-3 mb-6">
          {[
            { label: 'Original', source: DESIGN_ASSETS.creatorWide, time: '02:03' },
            { label: 'Edited', source: DESIGN_ASSETS.creatorPortrait, time: '01:43' },
          ].map(({ label, source, time }) => (
            <Pressable
              className="flex-1 gap-[5px]"
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: preview === label }}
              onPress={() => setPreview(label)}
            >
              <MediaImage
                className="aspect-[1.54] rounded-surface"
                source={source}
                duration={time}
              />
              <Row className="justify-between">
                <Copy
                  className={preview === label ? 'text-primary' : 'text-secondary'}
                  variant="small"
                >
                  {label}
                </Copy>
                <Icon name="play" color={preview === label ? COLORS.primary : COLORS.secondary} />
              </Row>
            </Pressable>
          ))}
        </Row>
      ) : null}
      <Row className="justify-between mb-6">
        <Copy variant="title">{reference ? `${saved}s shorter` : 'No AI cuts to review'}</Copy>
        {reference ? <Pill label={`${remaining.length} edits`} /> : null}
      </Row>
      {reference ? (
        <>
          <SectionTitle
            detail={
              <PressableText
                label="Restore all"
                onPress={() => setRestored(CUTS.map((cut) => cut.title))}
              />
            }
          >
            Suggested cuts
          </SectionTitle>
          {visibleCuts.map((cut) => {
            const isRestored = restored.includes(cut.title);
            return (
              <Glass className="p-3 gap-[3px] min-h-25 rounded-panel mb-3" key={cut.title}>
                <Row className="justify-between">
                  <Copy variant="label">{cut.title}</Copy>
                  <Copy className={isRestored ? 'text-success' : 'text-error'} variant="label">
                    {isRestored ? 'Restored' : `−${cut.seconds}s`}
                  </Copy>
                </Row>
                <Copy className="text-secondary" variant="caption">
                  {cut.time}
                </Copy>
                <Row className="justify-between">
                  <Pill className="bg-muted-surface" label={cut.type} mood="neutral" />
                  <Pressable
                    className="min-w-[95px] min-h-[33px] rounded-[9px] bg-lavender items-center justify-center"
                    accessibilityRole="button"
                    hitSlop={6}
                    onPress={() =>
                      setRestored((previous) =>
                        isRestored
                          ? previous.filter((title) => title !== cut.title)
                          : [...previous, cut.title],
                      )
                    }
                  >
                    <Copy className="text-primary" variant="small">
                      {isRestored ? 'Remove cut' : 'Restore'}
                    </Copy>
                  </Pressable>
                </Row>
              </Glass>
            );
          })}
        </>
      ) : (
        <View className="py-4">
          <Copy className="text-secondary">
            Suggested cuts appear after footage has been analyzed.
          </Copy>
        </View>
      )}
    </Screen>
  );
}
