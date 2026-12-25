import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, PanResponder, Platform } from 'react-native';

import type { DismissSheet } from '@/types/overlay';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function useSheetMotion(
  onClose: () => void,
  dismissible: boolean,
  onSwipeDismiss: () => void,
) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [offset] = useState(() => new Animated.Value(40));
  const closing = useRef(false);
  const reduceMotion = useRef(false);

  useEffect(() => {
    let mounted = true;
    const animation = (reduced: boolean) => {
      if (!mounted || closing.current) return;
      reduceMotion.current = reduced;
      const duration = reduced ? 0 : 220;
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(offset, {
          toValue: 0,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(animation, () => animation(false));
    return () => {
      mounted = false;
      opacity.stopAnimation();
      offset.stopAnimation();
    };
  }, [offset, opacity]);

  const dismiss: DismissSheet = (afterClose) => {
    if (closing.current) return;
    closing.current = true;
    const duration = reduceMotion.current ? 0 : 170;
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(offset, { toValue: 64, duration, useNativeDriver: USE_NATIVE_DRIVER }),
    ]).start(({ finished }) => {
      if (!finished) return;
      onClose();
      afterClose?.();
    });
  };

  function restore() {
    if (closing.current) return;
    Animated.spring(offset, { toValue: 0, speed: 24, useNativeDriver: USE_NATIVE_DRIVER }).start();
  }

  const { panHandlers } = PanResponder.create({
    onMoveShouldSetPanResponder: (_, { dx, dy }) =>
      dismissible && !closing.current && dy > 6 && dy > Math.abs(dx),
    onPanResponderMove: (_, { dy }) => offset.setValue(Math.max(0, dy)),
    onPanResponderRelease: (_, { dy, vy }) => {
      if (dismissible && (dy > 80 || (dy > 24 && vy > 0.8))) onSwipeDismiss();
      else restore();
    },
    onPanResponderTerminate: restore,
  });

  return { opacity, offset, dismiss, panHandlers };
}
