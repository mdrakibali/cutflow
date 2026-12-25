import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native';
import type { GestureResponderEvent } from 'react-native';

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
  const mounted = useRef(true);
  const dragOrigin = useRef(0);

  useEffect(() => {
    mounted.current = true;
    const animation = (reduced: boolean) => {
      if (!mounted.current || closing.current) return;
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
      mounted.current = false;
      opacity.stopAnimation();
      offset.stopAnimation();
    };
  }, [offset, opacity]);

  function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const duration = reduceMotion.current ? 0 : 170;
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.timing(offset, { toValue: 144, duration, useNativeDriver: USE_NATIVE_DRIVER }),
    ]).start(() => {
      if (mounted.current) onClose();
    });
  }

  function restore() {
    if (closing.current) return;
    if (reduceMotion.current) {
      offset.setValue(0);
      return;
    }
    Animated.spring(offset, { toValue: 0, speed: 24, useNativeDriver: USE_NATIVE_DRIVER }).start();
  }

  const dragHandlers = {
    onStartShouldSetResponder: () => dismissible && !closing.current,
    onResponderGrant: ({ nativeEvent }: GestureResponderEvent) => {
      dragOrigin.current = nativeEvent.pageY;
    },
    onResponderMove: ({ nativeEvent }: GestureResponderEvent) => {
      if (!closing.current)
        offset.setValue(Math.max(0, Math.min(nativeEvent.pageY - dragOrigin.current, 132)));
    },
    onResponderRelease: ({ nativeEvent }: GestureResponderEvent) => {
      if (dismissible && nativeEvent.pageY - dragOrigin.current > 80) onSwipeDismiss();
      else restore();
    },
    onResponderTerminate: restore,
  };

  return { opacity, offset, dismiss, dragHandlers };
}
