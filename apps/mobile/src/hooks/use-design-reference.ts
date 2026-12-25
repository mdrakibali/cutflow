import { useLocalSearchParams } from 'expo-router';

import type { ReferenceParams } from '@/types/navigation';

export function useDesignReference() {
  const { reference } = useLocalSearchParams<ReferenceParams>();
  return __DEV__ && reference === 'v3';
}
