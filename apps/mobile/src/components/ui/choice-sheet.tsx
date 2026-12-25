import { Pressable } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Copy } from '@/components/ui/copy';
import { Icon } from '@/components/ui/icon';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import type { ChoiceSheetProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function ChoiceSheet<Choice extends string>({
  title,
  choices,
  selected,
  onChange,
  onClose,
}: ChoiceSheetProps<Choice>) {
  return (
    <BottomSheet title={title} onClose={onClose}>
      {(dismiss) =>
        choices.map((choice, index) => (
          <Pressable
            key={choice}
            accessibilityRole="radio"
            aria-checked={choice === selected}
            onPress={() => {
              if (dismiss()) onChange(choice);
            }}
            className={classes(
              'min-h-12 flex-row items-center justify-between gap-3 active:opacity-55',
              index < choices.length - 1 && 'border-b border-b-divider',
              FOCUS_OUTLINE,
            )}
          >
            <Copy variant="label">{choice}</Copy>
            {choice === selected ? <Icon name="check" /> : null}
          </Pressable>
        ))
      }
    </BottomSheet>
  );
}
