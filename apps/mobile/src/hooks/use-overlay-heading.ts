import { useRef } from 'react';
import type { ComponentRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform } from 'react-native';
import type { View } from 'react-native';

export function useOverlayHeading() {
  const heading = useRef<ComponentRef<typeof View>>(null);

  function focusHeading() {
    if (Platform.OS === 'web') return;
    const target = findNodeHandle(heading.current);
    if (target != null) AccessibilityInfo.setAccessibilityFocus(target);
  }

  return { heading, focusHeading };
}
