import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import type { WorkflowNoticeProps } from '@/types/ui';

export function WorkflowNotice({ title, children }: WorkflowNoticeProps) {
  return (
    <Glass className="gap-[6px] rounded-panel p-3">
      <Copy variant="label">{title}</Copy>
      <Copy variant="small" className="text-secondary" accessibilityLiveRegion="polite">
        {children}
      </Copy>
    </Glass>
  );
}
