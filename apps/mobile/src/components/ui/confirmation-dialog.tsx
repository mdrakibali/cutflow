import { useRef } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { useOverlayHeading } from '@/hooks/use-overlay-heading';
import type { ConfirmationDialogProps } from '@/types/overlay';

export function ConfirmationDialog({
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const { heading, focusHeading } = useOverlayHeading();
  const acted = useRef(false);

  function cancel() {
    if (acted.current) return;
    acted.current = true;
    onCancel();
  }

  function confirm() {
    if (acted.current) return;
    acted.current = true;
    onConfirm();
  }

  return (
    <Modal
      transparent
      animationType="fade"
      className="web:focus:outline-none"
      onShow={focusHeading}
      onRequestClose={cancel}
    >
      <SafeAreaProvider>
        <SafeAreaView className="flex-1 bg-scrim">
          <View className="flex-1 items-center justify-center p-5">
            <View className="w-full max-w-[400px] max-h-full shrink" accessibilityViewIsModal>
              <Glass className="shrink gap-4 rounded-large bg-white p-5">
                <View ref={heading} accessible accessibilityRole="header">
                  <Copy variant="heading">{title}</Copy>
                </View>
                <ScrollView className="shrink" bounces={false}>
                  <Copy className="text-secondary">{message}</Copy>
                </ScrollView>
                <View className="gap-2">
                  <Action label={cancelLabel} kind="secondary" onPress={cancel} />
                  <Action label={confirmLabel} kind="destructive" onPress={confirm} />
                </View>
              </Glass>
            </View>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}
