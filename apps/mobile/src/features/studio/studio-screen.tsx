import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import type { IconName } from '@/components/ui/icon';
import { MediaImage } from '@/components/ui/media';
import {
  Action,
  Copy,
  Glass,
  IconAction,
  IconTile,
  PressableText,
  Row,
  SectionTitle,
} from '@/components/ui/primitives';
import { Screen, Wordmark } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { referenceProject, useDesignReference } from '@/config/design-reference';
import { colors, radius, space } from '@/config/design-tokens';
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
      <Glass style={styles.studioAction}>
        <IconTile icon={icon} size={56} />
        <View style={styles.flex}>
          <Copy variant="section">{title}</Copy>
          <Copy variant="small" color={colors.secondary}>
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
        <Glass style={styles.tabs}>
          <StudioTab label="Projects" icon="grid" active onPress={() => setViewAll(false)} />
          <StudioTab label="Create" icon="plus" onPress={newProject} />
          <StudioTab label="Models" icon="gear" onPress={() => router.push('/ai-models')} />
        </Glass>
      }
    >
      <Row style={styles.header}>
        <Wordmark />
        <Row>
          <IconAction
            icon="gear"
            label="Settings"
            size={26}
            onPress={() => router.push('/settings')}
          />
          {isReference ? (
            <MediaImage source={designAssets.creatorPortrait} style={styles.avatar} />
          ) : null}
        </Row>
      </Row>
      <Copy variant="title" accessibilityRole="header" style={styles.title}>
        Your studio
      </Copy>
      {populated ? (
        <>
          <Row style={styles.quickActions}>
            <Action
              label="New project"
              icon="plus"
              iconSize={28}
              onPress={newProject}
              style={styles.newButton}
            />
            <Pressable accessibilityRole="button" onPress={record} style={styles.recordButton}>
              <Glass style={styles.recordTile}>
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
            <Glass style={styles.latest}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${latest.name}`}
                onPress={() => openProject(latest.id)}
              >
                <MediaImage
                  source={isReference ? designAssets.creatorWide : undefined}
                  duration={durationLabel(projectDuration(latest.clips))}
                  style={styles.latestImage}
                />
              </Pressable>
              <Row style={styles.spaceBetween}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openProject(latest.id)}
                  style={styles.flex}
                >
                  <Copy variant="label">{latest.name}</Copy>
                  <Copy variant="caption" color={colors.secondary}>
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
              <Row style={styles.recent}>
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
          <Glass style={styles.empty}>
            <Glass style={styles.emptyIcon}>
              <Icon name="film" size={58} />
            </Glass>
            <Copy variant="heading">No projects yet</Copy>
            <Copy variant="small" color={colors.secondary} style={styles.emptyCopy}>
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
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={styles.tab}
    >
      <Icon name={icon} color={color} size={24} />
      <Copy variant="caption" color={color}>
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
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.recentItem}>
      <MediaImage style={styles.recentImage} source={source} duration={time} />
      <Copy variant="small" style={styles.recentName}>
        {name}
      </Copy>
      <Copy variant="caption" color={colors.secondary}>
        {date}
      </Copy>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { justifyContent: 'space-between', minHeight: 44, marginBottom: space.md },
  title: { fontSize: 32, lineHeight: 38, marginBottom: space.md },
  avatar: { width: 28, height: 28, borderRadius: radius.pill },
  empty: {
    minHeight: 292,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
    padding: space.gutter,
    marginBottom: 12,
  },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyCopy: { textAlign: 'center', maxWidth: 290 },
  studioAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 88,
    padding: space.md,
    marginBottom: 12,
  },
  tabs: {
    flexDirection: 'row',
    minHeight: 62,
    borderRadius: radius.card,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2 },
  quickActions: { alignItems: 'stretch', marginBottom: space.lg },
  newButton: {
    flex: 2,
    minHeight: 100,
    flexDirection: 'column',
    alignItems: 'flex-start',
    alignSelf: 'stretch',
  },
  recordButton: { flex: 1 },
  recordTile: {
    flex: 1,
    minHeight: 100,
    gap: 6,
    justifyContent: 'center',
    alignItems: 'flex-start',
    padding: space.md,
  },
  latest: { padding: space.sm, marginBottom: space.lg, gap: 4 },
  latestImage: { aspectRatio: 2.13, borderRadius: radius.md },
  spaceBetween: { justifyContent: 'space-between' },
  recent: { flexWrap: 'wrap', alignItems: 'flex-start', gap: space.sm },
  recentItem: { flexGrow: 1, flexBasis: '46%', maxWidth: '50%', gap: 4 },
  recentImage: { aspectRatio: 1.5 },
  recentName: { color: colors.text },
});
