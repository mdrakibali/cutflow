import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Progress } from '@/components/ui/progress';
import { Screen } from '@/components/ui/screen';
import { Wordmark } from '@/components/ui/wordmark';
import { useDesignReference } from '@/hooks/use-design-reference';
import { colors, space } from '@/constants/design-tokens';
import { useProjects } from '@/hooks/use-projects';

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
    <Screen className="flex-1 items-center justify-center" scroll={false} >
      <View className="items-center gap-3 mt-[-70px]" >
        <Glass className="w-28 h-28 rounded-[30px] items-center justify-center mb-[2px]" >
          <Icon name="scissors" size={66} />
        </Glass>
        <Wordmark size={47} />
        <Copy className="text-secondary text-[16px] leading-[22px]"  >
          AI video editor
        </Copy>
      </View>
      <View className="absolute bottom-[9%] items-center gap-3" >
        <Progress className="w-28" value={64}  />
        <Copy className="text-secondary" variant="small" >
          Getting things ready...
        </Copy>
      </View>
    </Screen>
  );
}


