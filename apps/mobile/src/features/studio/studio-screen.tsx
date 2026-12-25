import { classes } from '@/utils/classes';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/types/ui';
import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { IconTile } from '@/components/ui/icon-tile';
import { PressableText } from '@/components/ui/pressable-text';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { Wordmark } from '@/components/ui/wordmark';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/constants/design-tokens';
import { durationLabel, projectDuration, useProjects } from '@/stores/project-store';

function StudioAction({
  title,
  subtitle,
  icon,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: IconName;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Glass className="flex-row items-center gap-3 min-h-22 p-3 mb-3" >
        <IconTile icon={icon} size={56} />
        <View className="flex-1" >
          <Copy variant="section">{title}</Copy>
          <Copy className="text-secondary" variant="small" >
            {subtitle}
          </Copy>
        </View>
        <Icon name="chevronRight" />
      </Glass>
    </Pressable>
  );
}

export function StudioScreen() {
  const router = useRouter();
  const reference = useDesignReference();
  const { state } = useLocalSearchParams<{ state?: string }>();
  const { projects, selectProject } = useProjects();
  const [viewAll, setViewAll] = useState(false);
  const isReference = reference && state !== 'empty';
  const items = isReference ? [referenceProject] : projects;
  const latest = items[0];
  const populated = Boolean(latest);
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
        <Glass className="flex-row min-h-[62px] rounded-card justify-around items-center" >
          <StudioTab label="Projects" icon="grid" active onPress={() => setViewAll(false)} />
          <StudioTab label="Create" icon="plus" onPress={newProject} />
          <StudioTab label="Models" icon="gear" onPress={() => router.push('/ai-models')} />
        </Glass>
      }
    >
      <Row className="justify-between min-h-11 mb-3" >
        <Wordmark />
        <Row>
          <IconAction
            icon="gear"
            label="Settings"
            size={26}
            onPress={() => router.push('/settings')}
          />
          {isReference ? (
            <MediaImage className="w-7 h-7 rounded-pill" source={designAssets.creatorPortrait}  />
          ) : null}
        </Row>
      </Row>
      <Copy className="text-[32px] leading-[38px] mb-3" variant="title" accessibilityRole="header" >
        Your studio
      </Copy>
      {populated ? (
        <>
          <Row className="items-stretch mb-4" >
            <Action className="flex-2 min-h-25 flex-col items-start self-stretch"
              label="New project"
              icon="plus"
              iconSize={28}
              onPress={newProject}
              
            />
            <Pressable className="flex-1" accessibilityRole="button" onPress={record} >
              <Glass className="flex-1 min-h-25 gap-[6px] justify-center items-start p-3" >
                <Icon name="camera" size={31} />
                <Copy variant="label">Record</Copy>
              </Glass>
            </Pressable>
          </Row>
          <SectionTitle
            detail={
              showRecent ? (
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
            <Glass className="p-2 mb-4 gap-1" >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${latest.name}`}
                onPress={() => openProject(latest.id)}
              >
                <MediaImage className="aspect-[2.13] rounded-surface"
                  source={isReference ? designAssets.creatorWide : undefined}
                  duration={durationLabel(projectDuration(latest.clips))}
                  
                />
              </Pressable>
              <Row className="justify-between" >
                <Pressable className="flex-1"
                  accessibilityRole="button"
                  onPress={() => openProject(latest.id)}
                  
                >
                  <Copy variant="label">{latest.name}</Copy>
                  <Copy className="text-secondary" variant="caption" >
                    {latest.clips.length} clips · Draft
                  </Copy>
                </Pressable>
                <IconAction
                  icon="more"
                  label="Project actions"
                  boxed={false}
                  onPress={() =>
                    Alert.alert(latest.name, undefined, [
                      { text: 'Edit project', onPress: () => openProject(latest.id) },
                      { text: 'Cancel', style: 'cancel' },
                    ])
                  }
                />
              </Row>
            </Glass>
          ) : null}
          {showRecent ? (
            <>
              <SectionTitle>Recent projects</SectionTitle>
              <Row className="flex-wrap items-start gap-2" >
                {isReference ? (
                  <>
                    <RecentProject
                      name="Studio setup"
                      time="00:21"
                      date="Yesterday"
                      source={designAssets.deskBRoll}
                      onPress={() => openProject(referenceProject.id)}
                    />
                    <RecentProject
                      name="AI explainer"
                      time="00:38"
                      date="Dec 20"
                      source={designAssets.creatorPortrait}
                      onPress={() => openProject(referenceProject.id)}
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
                        date="Draft"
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
          <Glass className="min-h-73 items-center justify-center gap-3 p-5 mb-3" >
            <Glass className="w-[90px] h-[90px] rounded-card items-center justify-center mb-[2px]" >
              <Icon name="film" size={58} />
            </Glass>
            <Copy variant="heading">No projects yet</Copy>
            <Copy className="text-secondary text-center max-w-[290px]" variant="small"  >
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
    </Screen>
  );
}

function StudioTab({
  icon,
  label,
  onPress,
  active = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const color = active ? colors.primary : colors.secondary;
  return (
    <Pressable className="flex-1 min-h-14 items-center justify-center gap-[2px]"
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      
    >
      <Icon name={icon} color={color} size={24} />
      <Copy className={classes(active ? 'text-primary' : 'text-secondary')} variant="caption" >
        {label}
      </Copy>
    </Pressable>
  );
}

function RecentProject({
  name,
  time,
  date,
  source,
  onPress,
}: {
  name: string;
  time: string;
  date: string;
  source?: typeof designAssets.creatorWide;
  onPress: () => void;
}) {
  return (
    <Pressable className="grow basis-[46%] max-w-[50%] gap-1" accessibilityRole="button" onPress={onPress} >
      <MediaImage className="aspect-[1.5]"  source={source} duration={time} />
      <Copy className="text-ink" variant="small" >
        {name}
      </Copy>
      <Copy className="text-secondary" variant="caption" >
        {date}
      </Copy>
    </Pressable>
  );
}


