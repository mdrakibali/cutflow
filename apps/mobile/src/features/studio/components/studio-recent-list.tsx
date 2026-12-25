import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { RecentProject } from '@/features/studio/components/recent-project';
import type { StudioRecentListProps } from '@/features/studio/types/studio';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { formatRelativeDate } from '@/utils/project-operations';

export function StudioRecentList({
  items,
  isReference,
  viewAll,
  onOpenProject,
}: StudioRecentListProps) {
  return (
    <>
      <SectionTitle>Recent projects</SectionTitle>
      <Row className="flex-wrap items-start gap-2">
        {isReference ? (
          <>
            <RecentProject
              name="Studio setup"
              time="00:21"
              date="Yesterday"
              source={DESIGN_ASSETS.deskBRoll}
              onPress={() => onOpenProject(REFERENCE_PROJECT.id)}
            />
            <RecentProject
              name="AI explainer"
              time="00:38"
              date="Dec 20"
              source={DESIGN_ASSETS.creatorPortrait}
              onPress={() => onOpenProject(REFERENCE_PROJECT.id)}
            />
          </>
        ) : (
          items
            .slice(1, viewAll ? undefined : 3)
            .map((project) => (
              <RecentProject
                key={project.id}
                name={project.name}
                time={durationLabel(projectDuration(project.clips))}
                date={formatRelativeDate(project.updatedAt)}
                source={project.thumbnailUri ? { uri: project.thumbnailUri } : undefined}
                onPress={() => onOpenProject(project.id)}
              />
            ))
        )}
      </Row>
    </>
  );
}
