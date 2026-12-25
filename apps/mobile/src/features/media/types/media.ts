import type { FILTERS } from '@/features/media/constants/media-filters';

export type Filter = (typeof FILTERS)[number];
export type Resolution = '1080p' | '720p';
