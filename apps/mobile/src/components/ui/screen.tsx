import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Gradient } from '@/components/ui/gradient';
import { GRADIENTS } from '@/constants/design-tokens';
import type { ScreenProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Screen({
  children,
  footer,
  scroll = true,
  className,
  keyboard = false,
}: ScreenProps) {
  const contentClassName = classes('grow px-5 pt-3 pb-4', className);
  const body = scroll ? (
    <ScrollView
      contentContainerClassName={contentClassName}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={keyboard ? 'on-drag' : 'none'}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={contentClassName}>{children}</View>
  );
  return (
    <Gradient
      colors={GRADIENTS.screen}
      locations={GRADIENTS.screenStops}
      start={{ x: 0, y: 0.36 }}
      end={{ x: 1, y: 0.55 }}
      className="flex-1"
    >
      <SafeAreaView className="flex-1" testID="cutflow-screen-safe-area">
        <KeyboardAvoidingView
          className="flex-1"
          behavior={keyboard && Platform.OS === 'ios' ? 'padding' : undefined}
          enabled={keyboard}
        >
          {body}
          {footer ? <View className="gap-2 px-5 py-2">{footer}</View> : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Gradient>
  );
}
