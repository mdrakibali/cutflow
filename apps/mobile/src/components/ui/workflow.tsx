import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';

import { colors, radius, space } from '@/config/design-tokens';

import { Icon } from './icon';
import { MediaImage } from './media';
import { Copy, Glass, Row } from './primitives';

export type Step = { label: string; status: 'complete' | 'active' | 'waiting'; detail?: string };

export function JobSteps({ steps }: { steps: readonly Step[] }) {
  return (
    <View style={styles.steps}>
      {steps.map(({ label, status, detail }, index) => {
        const complete = status === 'complete';
        const active = status === 'active';
        const color = complete ? colors.success : active ? colors.primary : colors.secondary;
        return (
          <Row key={label} style={styles.step}>
            <View
              style={[
                styles.stepIcon,
                {
                  backgroundColor: complete
                    ? colors.successSurface
                    : active
                      ? colors.lavender
                      : colors.line,
                },
              ]}
            >
              {complete ? (
                <Icon name="check" color={color} size={18} />
              ) : (
                <Copy variant="small" color={color}>
                  {index + 1}
                </Copy>
              )}
            </View>
            <Copy variant="label" style={styles.flex}>
              {label}
            </Copy>
            <Copy variant="caption" color={color}>
              {detail ?? (complete ? 'Complete' : active ? 'In progress' : 'Queued')}
            </Copy>
          </Row>
        );
      })}
    </View>
  );
}

export function ProjectSummary({
  title,
  subtitle,
  media,
  children,
}: {
  title: string;
  subtitle: string;
  media?: ImageSourcePropType;
  children?: ReactNode;
}) {
  return (
    <Glass style={styles.summary}>
      <MediaImage source={media} style={styles.thumbnail} />
      <View style={styles.flex}>
        <Copy variant="section">{title}</Copy>
        <Copy variant="small" color={colors.secondary}>
          {subtitle}
        </Copy>
        {children ? <View style={styles.summaryExtra}>{children}</View> : null}
      </View>
    </Glass>
  );
}

export function WorkflowNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Glass style={styles.notice}>
      <Copy variant="label">{title}</Copy>
      <Copy variant="small" color={colors.secondary}>
        {children}
      </Copy>
    </Glass>
  );
}

const styles = StyleSheet.create({
  steps: { gap: space.sm, paddingVertical: space.xs },
  step: { minHeight: 41, gap: space.sm },
  stepIcon: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  flex: { flex: 1, gap: 3 },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    borderRadius: radius.panel,
    gap: space.md,
  },
  thumbnail: { width: 90, height: 65, borderRadius: radius.md },
  summaryExtra: { alignSelf: 'flex-start' },
  notice: { padding: space.md, gap: space.xs, borderRadius: radius.panel },
});
