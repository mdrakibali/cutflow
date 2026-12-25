import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { useOverlayHeading } from '@/hooks/use-overlay-heading';
import { useSheetMotion } from '@/hooks/use-sheet-motion';
import type { BottomSheetProps } from '@/types/overlay';

export function BottomSheet({
  title,
  children,
  onClose,
  closeLabel = 'Done',
  dismissible = true,
}: BottomSheetProps) {
  const { heading, focusHeading } = useOverlayHeading();
  const [visible, setVisible] = useState(true);
  const pendingClose = useRef<(() => void) | undefined>(undefined);
  const {
    opacity,
    offset,
    dismiss: animateOut,
    dragHandlers,
  } = useSheetMotion(
    () => setVisible(false),
    dismissible,
    () => dismiss(),
  );

  function dismiss(afterClose?: () => void) {
    if (pendingClose.current) return false;
    pendingClose.current = () => {
      onClose();
      afterClose?.();
    };
    Keyboard.dismiss();
    animateOut();
    return true;
  }

  function runPendingClose() {
    const callback = pendingClose.current;
    pendingClose.current = undefined;
    callback?.();
  }

  useEffect(() => {
    if (!visible && Platform.OS !== 'ios') runPendingClose();
  }, [visible]);

  function requestClose() {
    if (dismissible) dismiss();
  }

  return (
    <Modal
      visible={visible}
      transparent
      className="web:focus:outline-none"
      animationType="none"
      onShow={focusHeading}
      onRequestClose={requestClose}
      onDismiss={() => {
        if (Platform.OS === 'ios') runPendingClose();
      }}
    >
      <SafeAreaProvider>
        <Animated.View className="absolute inset-0 bg-scrim" style={{ opacity }}>
          {dismissible ? (
            <Pressable
              accessibilityLabel="Dismiss sheet"
              accessible={false}
              importantForAccessibility="no"
              tabIndex={-1}
              className="absolute inset-0"
              onPress={requestClose}
            />
          ) : null}
        </Animated.View>
        <SafeAreaView className="flex-1" pointerEvents="box-none">
          <KeyboardAvoidingView
            className="flex-1 justify-end items-center p-4"
            pointerEvents="box-none"
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <Animated.View
              className="w-full max-w-[560px] max-h-full shrink"
              style={{ opacity, transform: [{ translateY: offset }] }}
              accessibilityViewIsModal
              onAccessibilityEscape={requestClose}
            >
              <Glass frosted className="shrink overflow-hidden rounded-large bg-sheet px-5 pb-4">
                {dismissible ? (
                  <View
                    {...dragHandlers}
                    testID="cutflow-sheet-handle"
                    className="h-6 items-center justify-center web:touch-none"
                    importantForAccessibility="no"
                  >
                    <View className="h-1 w-9 rounded-pill bg-input" />
                  </View>
                ) : null}
                <Row className="min-h-12 gap-4 justify-between">
                  <View ref={heading} accessible accessibilityRole="header" className="flex-1">
                    <Copy variant="heading" numberOfLines={2}>
                      {title}
                    </Copy>
                  </View>
                  <PressableText label={closeLabel} onPress={() => dismiss()} />
                </Row>
                <ScrollView className="shrink" keyboardShouldPersistTaps="handled" bounces={false}>
                  {children(dismiss)}
                </ScrollView>
              </Glass>
            </Animated.View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}
