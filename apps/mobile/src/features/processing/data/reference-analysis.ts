import type { Step } from '@/types/ui';
export const analysisSteps: Step[] = [
  { label: 'Extract audio', status: 'complete' },
  { label: 'Transcribe speech', status: 'active' },
  { label: 'Detect retakes & pauses', status: 'waiting' },
  { label: 'Build preview', status: 'waiting' },
];

