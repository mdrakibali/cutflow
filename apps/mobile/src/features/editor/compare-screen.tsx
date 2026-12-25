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
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/constants/design-tokens';
import { useProjects } from '@/stores/project-store';

const cuts = [
  { title: 'Repeated take', time: '00:12 — 00:22', type: 'Retake', seconds: 10 },
  { title: 'Long pause', time: '00:36 — 00:43', type: 'Silence', seconds: 7 },
  { title: 'Filler words', time: '00:51 — 00:54', type: 'Filler', seconds: 3 },
];

export function CompareScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { active } = useProjects();
  const [restored, setRestored] = useState<string[]>([]);
  const [preview, setPreview] = useState('Edited');
  const visibleCuts = reference ? cuts : [];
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
        subtitle={reference ? referenceProject.name : active?.name}
        trailing={
          <Pressable accessibilityRole="button" onPress={done}>
            <Glass className="px-5 py-2 rounded-surface" >
              <Copy variant="small">Done</Copy>
            </Glass>
          </Pressable>
        }
      />
      {reference ? (
        <Row className="items-start gap-3 mb-6" >
          {[
            { label: 'Original', source: designAssets.creatorWide, time: '02:03' },
            { label: 'Edited', source: designAssets.creatorPortrait, time: '01:43' },
          ].map(({ label, source, time }) => (
            <Pressable className="flex-1 gap-[5px]"
              key={label}
              accessibilityRole="button"
              accessibilityState={{ selected: preview === label }}
              onPress={() => setPreview(label)}
              
            >
              <MediaImage className="aspect-[1.54] rounded-surface" source={source}  duration={time} />
              <Row className="justify-between" >
                <Copy className={classes(preview === label ? 'text-primary' : 'text-secondary')} variant="small" >
                  {label}
                </Copy>
                <Icon name="play" color={preview === label ? colors.primary : colors.secondary} />
              </Row>
            </Pressable>
          ))}
        </Row>
      ) : null}
      <Row className="justify-between mb-6" >
        <Copy variant="title">{reference ? `${saved}s shorter` : 'No AI cuts to review'}</Copy>
        {reference ? <Pill label={`${remaining.length} edits`} /> : null}
      </Row>
      {reference ? (
        <>
          <SectionTitle
            detail={
              <PressableText
                label="Restore all"
                onPress={() => setRestored(cuts.map((cut) => cut.title))}
              />
            }
          >
            Suggested cuts
          </SectionTitle>
          {visibleCuts.map((cut) => {
            const isRestored = restored.includes(cut.title);
            return (
              <Glass className="p-3 gap-[3px] min-h-25 rounded-panel mb-3" key={cut.title} >
                <Row className="justify-between" >
                  <Copy variant="label">{cut.title}</Copy>
                  <Copy className={classes(isRestored ? 'text-success' : 'text-error')} variant="label" >
                    {isRestored ? 'Restored' : `−${cut.seconds}s`}
                  </Copy>
                </Row>
                <Copy className="text-secondary" variant="caption" >
                  {cut.time}
                </Copy>
                <Row className="justify-between" >
                  <Pill className="bg-divider" label={cut.type} mood="neutral"  />
                  <Pressable className="min-w-[95px] min-h-[33px] rounded-[9px] bg-lavender items-center justify-center"
                    accessibilityRole="button"
                    onPress={() =>
                      setRestored((previous) =>
                        isRestored
                          ? previous.filter((title) => title !== cut.title)
                          : [...previous, cut.title],
                      )
                    }
                    
                  >
                    <Copy className="text-primary" variant="small" >
                      {isRestored ? 'Remove cut' : 'Restore'}
                    </Copy>
                  </Pressable>
                </Row>
              </Glass>
            );
          })}
        </>
      ) : (
        <View className="py-4" >
          <Copy className="text-secondary" >
            Suggested cuts appear after footage has been analyzed.
          </Copy>
        </View>
      )}
    </Screen>
  );
}


