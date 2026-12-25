import type { Step } from '@/types/ui';
export const renderSteps: Step[] = [
  { label: 'Compose edit', status: 'complete' },
  { label: 'Apply captions', status: 'complete' },
  { label: 'Encode video', status: 'active' },
  { label: 'Save to gallery', status: 'waiting', detail: 'Waiting' },
];

