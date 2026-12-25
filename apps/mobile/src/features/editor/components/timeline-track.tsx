import { Pressable, ScrollView, View } from 'react-native';

import { Copy } from '@/components/ui/copy';
import { Glass } from '@/components/ui/glass';
import { Icon } from '@/components/ui/icon';
import { IconAction } from '@/components/ui/icon-action';
import { MediaImage } from '@/components/ui/media-image';
import { Row } from '@/components/ui/row';
import {
  REFERENCE_CAPTIONS,
  REFERENCE_FRAMES,
  REFERENCE_MARKS,
  WAVEFORM_CLASSES,
} from '@/features/editor/data/reference-timeline';
import type { TimelineTrackProps } from '@/features/editor/types/timeline';
import { classes } from '@/utils/classes';
import { durationLabel } from '@/utils/project-duration';

export function TimelineTrack({
  clips,
  muted,
  reference,
  selected,
  total,
  onAdd,
  onSelect,
}: TimelineTrackProps) {
  return (
    <Glass className="p-2 gap-[5px] mb-[6px] rounded-surface">
      <Row className="justify-between">
        {(reference
          ? REFERENCE_MARKS
          : [0, 0.25, 0.5, 0.75, 1].map((part) => durationLabel(total * part))
        ).map((mark, index) => (
          <Copy className="text-secondary" key={index} variant="caption">
            {mark}
          </Copy>
        ))}
      </Row>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-[2px] grow py-[1px]"
      >
        {(reference
          ? REFERENCE_FRAMES.map((source) => ({ source }))
          : clips.map((clip) => ({
              source: clip.kind === 'image' && clip.uri ? { uri: clip.uri } : undefined,
            }))
        ).map(({ source }, index) => (
          <Pressable
            key={index}
            accessibilityRole="button"
            accessibilityState={{ selected: index === selected }}
            accessibilityLabel={`Select clip ${index + 1}`}
            onPress={() => onSelect(index)}
          >
            <MediaImage
              className={classes(
                'w-[42px] h-11 rounded-[4px] border-[1.5px] border-transparent',
                index === selected && 'border-primary',
              )}
              source={source}
            />
          </Pressable>
        ))}
        <IconAction
          className="w-[27px] h-11 rounded-[5px] bg-muted-surface"
          icon="plus"
          label="Add media"
          onPress={onAdd}
        />
      </ScrollView>
      <Row className="min-h-[34px] gap-[2px] overflow-hidden bg-lavender rounded-[4px] px-[5px]">
        <Icon name={muted ? 'mute' : 'volume'} size={15} />
        {reference ? (
          WAVEFORM_CLASSES.map((heightClass, index) => (
            <View
              className={classes('min-w-[1px] flex-1 rounded-[2px] bg-primary', heightClass)}
              key={index}
            />
          ))
        ) : (
          <Copy className="text-primary" variant="caption">
            {muted ? 'Audio muted' : 'Original audio'}
          </Copy>
        )}
      </Row>
      {reference ? (
        <Row className="gap-[3px] mb-2">
          {REFERENCE_CAPTIONS.map((caption) => (
            <View
              className="flex-1 items-center bg-success-surface rounded-[4px] py-[5px]"
              key={caption}
            >
              <Copy className="text-success" variant="caption" numberOfLines={1}>
                {caption}
              </Copy>
            </View>
          ))}
        </Row>
      ) : null}
      {reference ? (
        <View
          className="w-[2px] top-[19px] bottom-3 absolute bg-primary"
          pointerEvents="none"
          style={{ left: `${Math.min(94, 18 + selected * 11)}%` }}
        />
      ) : null}
    </Glass>
  );
}
