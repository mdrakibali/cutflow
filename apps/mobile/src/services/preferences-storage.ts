import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Preferences } from '@/types/project';

const welcomeKey = '@cutflow/welcome-seen';
const preferencesKey = '@cutflow/preferences';

function isPreferences(value: unknown): value is Preferences {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('export' in value) ||
    !('language' in value) ||
    !('captions' in value)
  )
    return false;
  const output = value.export;
  return (
    typeof value.language === 'string' &&
    typeof value.captions === 'string' &&
    typeof output === 'object' &&
    output !== null &&
    'resolution' in output &&
    typeof output.resolution === 'string' &&
    'ratio' in output &&
    typeof output.ratio === 'string' &&
    'frameRate' in output &&
    typeof output.frameRate === 'string' &&
    'fileType' in output &&
    typeof output.fileType === 'string' &&
    'mode' in output &&
    (output.mode === 'On-device' || output.mode === 'Cloud')
  );
}

export async function loadPreferences(
  applyWelcome: (seen: boolean) => void,
  applyPreferences: (value: Preferences) => void,
) {
  const saved = new Map(await AsyncStorage.multiGet([welcomeKey, preferencesKey]));
  applyWelcome(saved.get(welcomeKey) === 'yes');
  const raw = saved.get(preferencesKey);
  if (raw) {
    const parsed: unknown = JSON.parse(raw);
    if (isPreferences(parsed)) applyPreferences(parsed);
  }
}

export function persistWelcome() {
  return AsyncStorage.setItem(welcomeKey, 'yes');
}

export function persistPreferences(value: Preferences) {
  return AsyncStorage.setItem(preferencesKey, JSON.stringify(value));
}
