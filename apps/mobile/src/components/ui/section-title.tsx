import { Copy } from '@/components/ui/copy';
import { Row } from '@/components/ui/row';
import type { SectionTitleProps } from '@/types/ui';

export function SectionTitle({ children, detail, className }: SectionTitleProps) {
  return (
    <Row className="mb-[6px] justify-between">
      <Copy variant="section" accessibilityRole="header" className={className}>
        {children}
      </Copy>
      {detail}
    </Row>
  );
}
