import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { IconAction } from '@/components/ui/icon-action';
import { Row } from '@/components/ui/row';
import type { ScreenHeaderProps } from '@/types/ui';

export function ScreenHeader({
  title,
  subtitle,
  trailing,
  back = true,
  onBack,
  backFallback = '/studio',
}: ScreenHeaderProps) {
  const router = useRouter();
  function goBack() {
    if (onBack) onBack();
    else if (router.canGoBack()) router.back();
    else router.replace(backFallback);
  }
  return (
    <Row className="mb-4 min-h-[46px] gap-[10px]">
      {back ? (
        <IconAction
          icon="back"
          label="Go back"
          size={25}
          onPress={goBack}
          className="size-[38px] rounded-pill"
        />
      ) : null}
      <View className="flex-1 gap-[2px]">
        <Copy
          variant="heading"
          accessibilityRole="header"
          className="text-[20px] leading-6"
          numberOfLines={2}
        >
          {title}
        </Copy>
        {subtitle ? (
          <Copy variant="small" className="text-[11px] leading-[15px] text-secondary">
            {subtitle}
          </Copy>
        ) : null}
      </View>
      {trailing}
    </Row>
  );
}
