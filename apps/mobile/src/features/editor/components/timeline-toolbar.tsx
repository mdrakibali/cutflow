import { Pressable } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Icon } from '@/components/ui/icon';
import { COLORS } from '@/constants/design-tokens';
import { TIMELINE_TOOLS } from '@/features/editor/constants/timeline-tools';
import type { TimelineToolbarProps } from '@/features/editor/types/timeline';

export function TimelineToolbar({ activeTool, muted, onToolPress }: TimelineToolbarProps) {
  return (
    <Glass className="min-h-16 flex-row rounded-card">
      {TIMELINE_TOOLS.map(({ label, icon }) => (
        <Pressable
          key={label}
          className="flex-1 items-center justify-center gap-1"
          accessibilityRole="button"
          accessibilityState={{ selected: label === activeTool }}
          onPress={() => onToolPress(label)}
        >
          <Icon
            name={label === 'Audio' && muted ? 'mute' : icon}
            color={label === activeTool ? COLORS.primary : COLORS.text}
            size={25}
          />
          <Copy
            variant="caption"
            className={label === activeTool ? 'text-primary' : 'text-secondary'}
          >
            {label}
          </Copy>
        </Pressable>
      ))}
    </Glass>
  );
}
