import type { Step } from '@/types/ui';
export const RENDER_STEPS: Step[] = [
  { label: 'Compose edit', status: 'complete' },
  { label: 'Apply captions', status: 'complete' },
  { label: 'Encode video', status: 'active' },
  { label: 'Save to gallery', status: 'waiting', detail: 'Waiting' },
];
