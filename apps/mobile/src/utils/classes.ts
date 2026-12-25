import { twMerge } from 'tailwind-merge';
import type { ClassNameValue } from 'tailwind-merge';

export function classes(...values: ClassNameValue[]) {
  return twMerge(values);
}
