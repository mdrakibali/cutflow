import { usePreventRemove } from 'expo-router';
import { useState } from 'react';

export function useLeaveConfirmation(dirty: boolean) {
  const [repeat, setRepeat] = useState<() => void>();
  const [leaving, setLeaving] = useState(false);
  const disablePrevention = usePreventRemove(dirty && !leaving, ({ repeat: retry }) =>
    setRepeat(() => retry),
  );

  function allowLeave() {
    setLeaving(true);
    disablePrevention();
  }

  function discard() {
    setRepeat(undefined);
    setLeaving(true);
    repeat?.();
  }

  return {
    confirming: Boolean(repeat),
    cancel: () => setRepeat(undefined),
    discard,
    allowLeave,
  };
}
