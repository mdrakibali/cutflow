import type { ComponentRef, ReactNode, RefObject } from 'react';
import type { ImageSourcePropType, TextProps, View } from 'react-native';
import type { Href } from 'expo-router';

import type { COPY_VARIANTS } from '@/constants/typography';
import type { ICON_PATHS } from '@/constants/icon-paths';
import type { ICON_TILE_SIZES } from '@/constants/icon-tile-sizes';

export type IconName = keyof typeof ICON_PATHS;
export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  solid?: boolean;
};

export type ClassNameProps = { className?: string };
export type ChildrenProps = { children: ReactNode };
export type SurfaceRef = RefObject<ComponentRef<typeof View> | null>;
export type CopyProps = Omit<TextProps, 'style'> & { variant?: keyof typeof COPY_VARIANTS };
export type GlassProps = ChildrenProps &
  ClassNameProps & {
    frosted?: boolean;
    blurTarget?: SurfaceRef;
  };

export type ActionProps = ClassNameProps & {
  label: string;
  onPress: () => void;
  icon?: IconName;
  iconSize?: number;
  kind?: 'primary' | 'secondary' | 'quiet' | 'destructive';
  disabled?: boolean;
};

export type IconActionProps = ClassNameProps & {
  icon: IconName;
  label: string;
  onPress: () => void;
  color?: string;
  boxed?: boolean;
  size?: number;
  disabled?: boolean;
};

export type IconTileProps = ClassNameProps & {
  icon: IconName;
  size?: keyof typeof ICON_TILE_SIZES;
  color?: string;
  iconSize?: number;
};

export type PillMood = 'brand' | 'neutral' | 'success' | 'error' | 'dark';
export type PillProps = ClassNameProps & {
  label: string;
  mood?: PillMood;
  active?: boolean;
  onPress?: () => void;
  icon?: IconName;
};

export type ToggleProps = { value: boolean; onChange: (value: boolean) => void; label: string };
export type ProgressProps = ClassNameProps & { value: number; height?: 6 | 7 };
export type SectionTitleProps = ChildrenProps & ClassNameProps & { detail?: ReactNode };
export type PressableTextProps = ClassNameProps & { label: string; onPress: () => void };

export type ScreenProps = ChildrenProps &
  ClassNameProps & {
    footer?: ReactNode;
    scroll?: boolean;
    keyboard?: boolean;
  };
export type ScreenHeaderProps = {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  back?: boolean;
  onBack?: () => void;
  backFallback?: Href;
};
export type WordmarkProps = { size?: 26 | 47 };

export type MediaImageProps = ClassNameProps & {
  source?: ImageSourcePropType;
  children?: ReactNode;
  duration?: string;
  blurTarget?: SurfaceRef;
};
export type DeviceVideoProps = ClassNameProps & { uri: string };

export type SettingsRowProps = {
  label: string;
  subtitle?: string;
  value?: string;
  icon?: IconName;
  onPress?: () => void;
  trailing?: ReactNode;
  last?: boolean;
  spacious?: boolean;
  showChevron?: boolean;
};
export type ChoiceSheetProps<Choice extends string> = {
  title: string;
  choices: readonly Choice[];
  selected?: Choice;
  onChange: (choice: Choice) => void;
  onClose: () => void;
};

export type Step = { label: string; status: 'complete' | 'active' | 'waiting'; detail?: string };
export type JobStepsProps = { steps: readonly Step[] };
export type ProjectSummaryProps = {
  title: string;
  subtitle: string;
  media?: ImageSourcePropType;
  children?: ReactNode;
};
export type WorkflowNoticeProps = ChildrenProps & { title: string };
