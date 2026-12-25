import { useRouter } from 'expo-router';
import { useRef } from 'react';
import type { ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { MediaImage } from '@/components/ui/media';
import {
  Action,
  Copy,
  Glass,
  IconTile,
  Pill,
  PressableText,
  Row,
} from '@/components/ui/primitives';
import { Screen, Wordmark } from '@/components/ui/screen';
import { designAssets } from '@/config/design-assets';
import { colors, radius, space } from '@/config/design-tokens';
import { useProjects } from '@/stores/project-store';

const thumbnails = [
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.creatorPortrait,
  designAssets.deskBRoll,
  designAssets.deskBRoll,
];

export function WelcomeScreen() {
  const router = useRouter();
  const portrait = useRef<ComponentRef<typeof View>>(null);
  const { completeWelcome } = useProjects();
  function enterStudio() {
    completeWelcome();
    router.replace('/studio');
  }
  return (
    <Screen footer={<Action label="Get started" onPress={enterStudio} />}>
      <Row style={styles.header}>
        <Wordmark />
        <PressableText label="Skip" onPress={enterStudio} color={colors.secondary} />
      </Row>
      <Glass style={styles.hero}>
        <MediaImage
          source={designAssets.creatorPortrait}
          style={styles.portrait}
          blurTarget={portrait}
        />
        <Glass frosted blurTarget={portrait} style={[styles.callout, styles.remove]}>
          <IconTile icon="scissors" size={32} />
          <View>
            <Copy variant="small">Remove retakes</Copy>
            <Copy variant="caption" color={colors.success}>
              20s saved
            </Copy>
          </View>
        </Glass>
        <Glass frosted blurTarget={portrait} style={[styles.callout, styles.captions]}>
          <IconTile icon="film" size={30} />
          <View>
            <Copy variant="small">Auto captions</Copy>
            <Copy variant="caption" color={colors.secondary}>
              Ready to edit
            </Copy>
          </View>
        </Glass>
        <Row style={styles.filmstrip}>
          {thumbnails.map((source, index) => (
            <MediaImage key={index} source={source} style={styles.thumbnail} />
          ))}
        </Row>
      </Glass>
      <View style={styles.copy}>
        <Copy variant="hero" accessibilityRole="header">
          {'Create more.\nEdit less.'}
        </Copy>
        <Copy color={colors.secondary} style={styles.subtitle}>
          Turn raw footage into polished videos with smart cuts, captions and a timeline you
          control.
        </Copy>
        <Row style={styles.tags}>
          <Pill label="Smart cuts" />
          <Pill label="Auto captions" />
          <Pill label="Local export" />
        </Row>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { justifyContent: 'space-between', minHeight: 44, marginBottom: space.lg },
  hero: {
    aspectRatio: 1.12,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: space.lg,
  },
  portrait: { width: '50%', height: '79%', borderRadius: radius.control },
  callout: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minWidth: '48%',
    padding: space.sm,
    borderRadius: radius.md,
  },
  remove: { top: '8%', left: 6 },
  captions: { bottom: '29%', right: 6 },
  filmstrip: { width: '100%', gap: 3, paddingHorizontal: 5 },
  thumbnail: { flex: 1, aspectRatio: 1.16, borderRadius: 5 },
  copy: { marginTop: space.md, gap: space.md },
  subtitle: { fontSize: 15, lineHeight: 20 },
  tags: { gap: 5, flexWrap: 'wrap', marginTop: 4 },
});
