import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Copy, Glass, Progress } from '@/components/ui/primitives';
import { Screen, Wordmark } from '@/components/ui/screen';
import { useDesignReference } from '@/config/design-reference';
import { colors, space } from '@/config/design-tokens';
import { useProjects } from '@/stores/project-store';

export function SplashScreen() {
  const router = useRouter();
  const { ready, welcomed } = useProjects();
  const reference = useDesignReference();
  useEffect(() => {
    if (!ready || reference) return;
    const timeout = setTimeout(() => router.replace(welcomed ? '/studio' : '/welcome'), 680);
    return () => clearTimeout(timeout);
  }, [ready, reference, router, welcomed]);

  return (
    <Screen scroll={false} style={styles.screen}>
      <View style={styles.identity}>
        <Glass style={styles.logo}>
          <Icon name="scissors" size={66} />
        </Glass>
        <Wordmark size={47} />
        <Copy color={colors.secondary} style={styles.tagline}>
          AI video editor
        </Copy>
      </View>
      <View style={styles.loading}>
        <Progress value={64} style={styles.track} />
        <Copy variant="small" color={colors.secondary}>
          Getting things ready...
        </Copy>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  identity: { alignItems: 'center', gap: space.md, marginTop: -70 },
  logo: {
    width: 112,
    height: 112,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tagline: { fontSize: 16, lineHeight: 22 },
  loading: { position: 'absolute', bottom: '9%', alignItems: 'center', gap: space.md },
  track: { width: 112 },
});
