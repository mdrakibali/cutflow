import { View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Icon } from '@/components/ui/icon';
import { Row } from '@/components/ui/row';
import { COLORS } from '@/constants/design-tokens';
import type { JobStepsProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function JobSteps({ steps }: JobStepsProps) {
  return (
    <View className="gap-2 py-[6px]">
      {steps.map(({ label, status, detail }, index) => {
        const complete = status === 'complete';
        const active = status === 'active';
        return (
          <Row key={label} className="min-h-[41px]">
            <View
              className={classes(
                'size-[26px] items-center justify-center rounded-pill',
                complete ? 'bg-success-surface' : active ? 'bg-lavender' : 'bg-muted-surface',
              )}
            >
              {complete ? (
                <Icon name="check" color={COLORS.success} size={18} />
              ) : (
                <Copy variant="small" className={active ? 'text-primary' : 'text-secondary'}>
                  {index + 1}
                </Copy>
              )}
            </View>
            <Copy variant="label" className="flex-1 gap-[3px]">
              {label}
            </Copy>
            <Copy
              variant="caption"
              className={complete ? 'text-success' : active ? 'text-primary' : 'text-secondary'}
            >
              {detail ?? (complete ? 'Complete' : active ? 'In progress' : 'Queued')}
            </Copy>
          </Row>
        );
      })}
    </View>
  );
}
