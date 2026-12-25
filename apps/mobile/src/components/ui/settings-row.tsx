import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, space } from '@/config/design-tokens';

import { Icon } from './icon';
import type { IconName } from './icon';
import { Copy, Glass, IconTile, PressableText, Row } from './primitives';

export function SettingsRow({
  label,
  subtitle,
  value,
  icon,
  onPress,
  trailing,
  last = false,
  spacious = false,
  showChevron = true,
}: {
  label: string;
  subtitle?: string;
  value?: string;
  icon?: IconName;
  onPress?: () => void;
  trailing?: ReactNode;
  last?: boolean;
  spacious?: boolean;
  showChevron?: boolean;
}) {
  const contents = (
    <Row style={[styles.contents, spacious && styles.spacious]}>
      {icon ? <IconTile icon={icon} size={42} /> : null}
      <View style={styles.copy}>
        <Copy variant="label">{label}</Copy>
        {subtitle ? (
          <Copy variant="small" color={colors.secondary}>
            {subtitle}
          </Copy>
        ) : null}
      </View>
      {value ? (
        <Copy
          variant="small"
          color={icon ? colors.primary : colors.secondary}
          style={icon && styles.leadingValue}
        >
          {value}
        </Copy>
      ) : null}
      {trailing ??
        (onPress && showChevron ? (
          <Icon name="chevronRight" color={colors.secondary} size={18} />
        ) : null)}
    </Row>
  );
  const rowStyle = [styles.row, last && styles.last];
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [...rowStyle, pressed && styles.pressed]}
    >
      {contents}
    </Pressable>
  ) : (
    <View style={rowStyle}>{contents}</View>
  );
}

export function ChoiceSheet({
  title,
  choices,
  selected,
  onChange,
  onClose,
}: {
  title: string;
  choices: readonly string[];
  selected?: string;
  onChange: (choice: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel="Dismiss choices"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <Glass frosted style={styles.sheet}>
          <Row style={styles.sheetHeader}>
            <Copy variant="heading" accessibilityRole="header">
              {title}
            </Copy>
            <PressableText label="Done" onPress={onClose} />
          </Row>
          {choices.map((choice) => (
            <Pressable
              key={choice}
              accessibilityRole="radio"
              aria-checked={choice === selected}
              onPress={() => {
                onChange(choice);
                onClose();
              }}
              style={styles.choice}
            >
              <Copy variant="label">{choice}</Copy>
              {choice === selected ? <Icon name="check" /> : null}
            </Pressable>
          ))}
        </Glass>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  row: { borderBottomWidth: 1, borderBottomColor: colors.line },
  last: { borderBottomWidth: 0 },
  contents: { minHeight: 60, gap: space.md, paddingVertical: space.md },
  spacious: { minHeight: 89 },
  leadingValue: { minWidth: 86 },
  copy: { flex: 1, gap: 2 },
  pressed: { opacity: 0.55 },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(35, 34, 56, 0.30)',
    padding: space.lg,
  },
  sheet: { padding: space.gutter, borderRadius: radius.large, gap: space.sm },
  sheetHeader: { justifyContent: 'space-between', marginBottom: space.md },
  choice: {
    minHeight: 48,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
});
