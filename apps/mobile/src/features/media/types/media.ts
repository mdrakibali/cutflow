import type { filters } from '@/features/media/constants/media-filters';

export type Filter = (typeof filters)[number];
export type Resolution = '1080p' | '720p';
