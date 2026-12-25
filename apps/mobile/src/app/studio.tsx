import type { ScreenStateParams } from '@/types/navigation';
import { StudioAction } from '@/features/studio/components/studio-action';
import { StudioTab } from '@/features/studio/components/studio-tab';
import { RecentProject } from '@/features/studio/components/recent-project';
import { ProjectActionsSheet } from '@/features/studio/components/project-actions-sheet';
import {
  PROJECT_LABEL_BY_SORT,
  PROJECT_SORT_BY_LABEL,
  PROJECT_SORT_OPTIONS,
} from '@/features/studio/constants/project-sort-options';
import type { ProjectSortLabel } from '@/features/studio/constants/project-sort-options';

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { ChoiceSheet } from '@/components/ui/choice-sheet';
import { Copy } from '@/components/ui/copy';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { Wordmark } from '@/components/ui/wordmark';
import { WorkflowNotice } from '@/components/ui/workflow-notice';
import { DESIGN_ASSETS } from '@/constants/design-assets';
import { COLORS } from '@/constants/design-tokens';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import { useDesignReference } from '@/hooks/use-design-reference';
import { REFERENCE_PROJECT } from '@/data/reference-project';
import { durationLabel, projectDuration } from '@/utils/project-duration';
import { filterAndSortProjects, formatRelativeDate } from '@/utils/project-operations';
import { useProjects } from '@/hooks/use-projects';
import type { Project, ProjectSort } from '@/types/project';
import { classes } from '@/utils/classes';

export default function StudioScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { state } = useLocalSearchParams<ScreenStateParams>();
  const { projects, storageError, selectProject, renameProject, duplicateProject, deleteProject } =
    useProjects();
  const [viewAll, setViewAll] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<ProjectSort>('updated');
  const [choosingSort, setChoosingSort] = useState(false);
  const [actionProject, setActionProject] = useState<Project>();
  const [pendingDelete, setPendingDelete] = useState<Project>();
  const isReference = reference && state !== 'empty';
  const items = isReference ? [REFERENCE_PROJECT] : filterAndSortProjects(projects, query, sort);
  const latest = items[0];
  const populated = isReference || projects.length > 0;
  const showRecent = isReference || items.length > 1;
  const newProject = () => router.push('/media-permission');
  const record = () => router.push('/record');
  function openProject(id: string) {
    if (isReference) router.push({ pathname: '/clip-order', params: { reference: 'v3' } });
    else {
      selectProject(id);
      router.push('/clip-order');
    }
  }

  return (
    <Screen
      footer={
        <Glass className="flex-row min-h-[62px] rounded-card justify-around items-center">
          <StudioTab
            label="Projects"
            icon="project-grid"
            active
            onPress={() => setViewAll(false)}
          />
          <StudioTab label="Create" icon="plus" onPress={newProject} />
          <StudioTab label="Models" icon="gear" onPress={() => router.push('/ai-models')} />
        </Glass>
      }
    >
      <Row className="justify-between min-h-11 mb-3">
        <Wordmark />
        <Row>
          <IconAction
            icon="gear"
            label="Settings"
            size={26}
            onPress={() => router.push('/settings')}
          />
          {isReference ? (
            <MediaImage className="w-7 h-7 rounded-pill" source={DESIGN_ASSETS.creatorPortrait} />
          ) : null}
        </Row>
      </Row>
      <Copy className="text-[32px] leading-[38px] mb-3" variant="title" accessibilityRole="header">
        Your studio
      </Copy>
      {storageError ? <WorkflowNotice title="Storage">{storageError}</WorkflowNotice> : null}
      {populated ? (
        <>
          <Row className="items-stretch mb-4">
            <Action
              className="flex-2 min-h-25 flex-col items-start self-stretch"
              label="New project"
              icon="plus"
              iconSize={28}
              onPress={newProject}
            />
            <Pressable className="flex-1" accessibilityRole="button" onPress={record}>
              <Glass className="flex-1 min-h-25 gap-[6px] justify-center items-start p-3">
                <Icon name="camera" size={31} />
                <Copy variant="label">Record</Copy>
              </Glass>
            </Pressable>
          </Row>
          {!isReference && projects.length > 1 ? (
            <Row className="gap-2 mb-3">
              <TextInput
                className={classes(
                  'flex-1 min-h-11 rounded-surface border border-input bg-white px-3 font-body text-sm text-ink focus:border-primary',
                  FOCUS_OUTLINE,
                )}
                accessibilityLabel="Search projects"
                placeholder="Search projects"
                placeholderTextColor={COLORS.secondary}
                value={query}
                onChangeText={setQuery}
              />
              <PressableText label="Sort" onPress={() => setChoosingSort(true)} />
            </Row>
          ) : null}
          <SectionTitle
            detail={
              isReference || items.length > 3 ? (
                <PressableText
                  label={viewAll ? 'Show less' : 'View all'}
                  onPress={() => setViewAll((current) => !current)}
                />
              ) : null
            }
          >
            Continue editing
          </SectionTitle>
          {latest ? (
            <Glass className="p-2 mb-4 gap-1">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${latest.name}`}
                onPress={() => openProject(latest.id)}
              >
                <MediaImage
                  className="aspect-[2.13] rounded-surface"
                  source={
                    isReference
                      ? DESIGN_ASSETS.creatorWide
                      : latest.thumbnailUri
                        ? { uri: latest.thumbnailUri }
                        : undefined
                  }
                  duration={durationLabel(projectDuration(latest.clips))}
                />
              </Pressable>
              <Row className="justify-between">
                <Pressable
                  className="flex-1"
                  accessibilityRole="button"
                  onPress={() => openProject(latest.id)}
                >
                  <Copy variant="label" numberOfLines={1}>
                    {latest.name}
                  </Copy>
                  <Copy className="text-secondary" variant="caption">
                    {latest.clips.length} clips ·{' '}
                    {isReference ? 'Draft' : formatRelativeDate(latest.updatedAt)}
                  </Copy>
                </Pressable>
                <IconAction
                  icon="more"
                  label="Project actions"
                  boxed={false}
                  onPress={() => setActionProject(latest)}
                />
              </Row>
            </Glass>
          ) : (
            <WorkflowNotice title="No matching projects">
              Try a different search term to find your saved projects.
            </WorkflowNotice>
          )}
          {showRecent ? (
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
                      onPress={() => openProject(REFERENCE_PROJECT.id)}
                    />
                    <RecentProject
                      name="AI explainer"
                      time="00:38"
                      date="Dec 20"
                      source={DESIGN_ASSETS.creatorPortrait}
                      onPress={() => openProject(REFERENCE_PROJECT.id)}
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
                        onPress={() => openProject(project.id)}
                      />
                    ))
                )}
              </Row>
            </>
          ) : null}
        </>
      ) : (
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
            onPress={newProject}
          />
          <StudioAction
            title="Record footage"
            subtitle="Use your camera and teleprompter"
            icon="camera"
            onPress={record}
          />
        </>
      )}
      {choosingSort ? (
        <ChoiceSheet<ProjectSortLabel>
          title="Sort projects"
          choices={PROJECT_SORT_OPTIONS}
          selected={PROJECT_LABEL_BY_SORT[sort]}
          onChange={(label) => setSort(PROJECT_SORT_BY_LABEL[label])}
          onClose={() => setChoosingSort(false)}
        />
      ) : null}
      {actionProject ? (
        <ProjectActionsSheet
          project={actionProject}
          reference={isReference}
          onClose={() => setActionProject(undefined)}
          onOpen={() => openProject(actionProject.id)}
          onRename={(name) => renameProject(actionProject.id, name)}
          onDuplicate={() => duplicateProject(actionProject.id)}
          onDelete={() => setPendingDelete(actionProject)}
        />
      ) : null}
      {pendingDelete ? (
        <ConfirmationDialog
          title="Delete project?"
          message={`“${pendingDelete.name}” will be removed from Cutflow. Your original media stays on your device.`}
          confirmLabel="Delete project"
          onCancel={() => setPendingDelete(undefined)}
          onConfirm={() => {
            deleteProject(pendingDelete.id);
            setPendingDelete(undefined);
          }}
        />
      ) : null}
    </Screen>
  );
}
