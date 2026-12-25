import { extendTailwindMerge } from 'tailwind-merge';
import type { ClassNameValue } from 'tailwind-merge';

const merge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['small', 'surface', 'control', 'panel', 'card', 'large', 'pill'],
      shadow: ['glass', 'primary'],
    },
  },
});

export function classes(...values: ClassNameValue[]) {
  return merge(values);
}
