import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Icon } from '@/components/ui/icon';
import { StudioAction } from '@/features/studio/components/studio-action';
import type { StudioEmptyStateProps } from '@/features/studio/types/studio';

export function StudioEmptyState({ onNewProject, onRecord }: StudioEmptyStateProps) {
  return (
    <>
      <Glass className="min-h-73 items-center justify-center gap-3 p-5 mb-3">
        <Glass className="w-[90px] h-[90px] rounded-card items-center justify-center mb-[2px]">
          <Icon name="film" size={58} />
        </Glass>
        <Copy variant="heading">No projects yet</Copy>
        <Copy className="text-secondary text-center max-w-[290px]" variant="small">
          Create a project by importing your videos or record something new.
        </Copy>
      </Glass>
      <StudioAction
        title="New project"
        subtitle="Import videos from your device"
        icon="plus"
        onPress={onNewProject}
      />
      <StudioAction
        title="Record footage"
        subtitle="Use your camera and teleprompter"
        icon="camera"
        onPress={onRecord}
      />
    </>
  );
}
