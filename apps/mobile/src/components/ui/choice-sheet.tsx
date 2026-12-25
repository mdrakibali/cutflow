import { Modal, Pressable, View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Icon } from '@/components/ui/icon';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import type { ChoiceSheetProps } from '@/types/ui';

export function ChoiceSheet<Choice extends string>({
  title,
  choices,
  selected,
  onChange,
  onClose,
}: ChoiceSheetProps<Choice>) {
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-scrim p-4">
        <Pressable
          accessibilityLabel="Dismiss choices"
          onPress={onClose}
          className="absolute inset-0"
        />
        <Glass frosted className="gap-2 rounded-large p-5">
          <Row className="mb-3 justify-between">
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
              className="min-h-12 flex-row items-center justify-between border-b border-b-divider"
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
