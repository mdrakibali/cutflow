import { Copy } from '@/components/ui/copy';
import type { WordmarkProps } from '@/types/ui';
import { classes } from '@/utils/classes';

export function Wordmark({ size = 26 }: WordmarkProps) {
  return (
    <Copy
      accessibilityLabel="Cutflow"
      className={classes(
        'font-wordmark text-primary',
        size === 47 ? 'text-[47px] leading-[57px]' : 'text-[26px] leading-8',
      )}
    >
      cutflow.
    </Copy>
  );
}
