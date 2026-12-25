import { FILTERS } from '@/features/media/constants/media-filters';
import { MediaImportSheet } from '@/features/media/components/media-import-sheet';
import { useGallery } from '@/features/media/hooks/use-gallery';
import { galleryThumbnail } from '@/features/media/utils/gallery-thumbnail';
import { classes } from '@/utils/classes';

import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { MediaImage } from '@/components/ui/media-image';
import { Action } from '@/components/ui/action';
import { Copy } from '@/components/ui/copy';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { Glass } from '@/components/ui/glass';
import { IconAction } from '@/components/ui/icon-action';
import { Row } from '@/components/ui/row';
import { SectionTitle } from '@/components/ui/section-title';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { WorkflowNotice } from '@/components/ui/workflow-notice';

import { durationLabel, projectDuration } from '@/utils/project-duration';

export default function GalleryScreen() {
  const {
    reference,
    filter,
    setFilter,
    selected,
    selectedClips,
    visible,
    picking,
    error,
    chooseFromDevice,
    addClips,
    toggle,
    clear,
  } = useGallery();
  const [importing, setImporting] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const videoOnly = selectedClips.every((clip) => clip.kind !== 'image');
  const count = selected.length;
  const itemLabel = videoOnly ? 'video' : 'item';
  return (
    <Screen
      footer={
        <Action
          label={count ? `Add ${count} ${itemLabel}${count === 1 ? '' : 's'}` : 'Add videos'}
          disabled={!count || picking}
          onPress={addClips}
        />
      }
    >
      <ScreenHeader
        title="Import media"
        subtitle="Recents"
        trailing={
          <Pressable
            accessibilityRole="button"
            onPress={() => setImporting(true)}
            disabled={picking}
            accessibilityState={{ disabled: picking, busy: picking }}
            hitSlop={6}
          >
            <Glass className="px-3 py-2 rounded-surface">
              <Copy variant="small">Albums</Copy>
            </Glass>
          </Pressable>
        }
      />
      <Row className="gap-[6px] mb-3">
        {FILTERS.map((item) => (
          <Pressable
            className={classes(
              'flex-1 min-h-11 items-center justify-center rounded-surface bg-white',
              item === filter && 'bg-primary',
            )}
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: item === filter }}
            onPress={() => setFilter(item)}
          >
            <Copy className={item === filter ? 'text-white' : 'text-secondary'} variant="label">
              {item}
            </Copy>
          </Pressable>
        ))}
      </Row>
      {error ? <WorkflowNotice title="Media unavailable">{error}</WorkflowNotice> : null}
      {visible.length ? (
        <View className="flex-row flex-wrap gap-x-[2%] gap-y-[9px] mb-3">
          {visible.map((clip) => {
            const number = selected.indexOf(clip.id) + 1;
            return (
              <Pressable
                className="w-[32%]"
                key={clip.id}
                accessibilityRole="checkbox"
                accessibilityLabel={clip.name}
                aria-checked={number > 0}
                onPress={() => toggle(clip.id)}
              >
                <MediaImage
                  className={classes(
                    'aspect-[1.06] rounded-surface border-transparent border-2',
                    !!number && 'border-primary',
                  )}
                  source={galleryThumbnail(clip, reference)}
                >
                  <View
                    className={classes(
                      'absolute top-[5px] right-[5px] w-6 h-6 rounded-pill items-center justify-center bg-white',
                      !!number && 'bg-primary',
                    )}
                  >
                    <Copy className={number ? 'text-white' : 'text-secondary'} variant="caption">
                      {number || '○'}
                    </Copy>
                  </View>
                  {clip.kind === 'video' ? (
                    <View className="absolute left-[5px] bottom-[3px] rounded-pill bg-white px-[5px] py-[2px]">
                      <Copy variant="caption">{durationLabel(clip.duration)}</Copy>
                    </View>
                  ) : null}
                </MediaImage>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Glass className="gap-3 min-h-[230px] items-center justify-center p-5 mb-4">
          <Copy variant="heading">Choose from your library</Copy>
          <Copy className="text-secondary text-center">
            Select the files you want to add to this project.
          </Copy>
          <Action
            label={picking ? 'Opening library…' : 'Open albums'}
            kind="secondary"
            disabled={picking}
            onPress={() => setImporting(true)}
          />
        </Glass>
      )}
      <SectionTitle
        className="text-[14px]"
        detail={
          <Copy className="text-secondary" variant="small">
            {durationLabel(projectDuration(selectedClips))} total
          </Copy>
        }
      >
        Selected ({count})
      </SectionTitle>
      <ScrollView
        className="grow-0"
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-2 items-center"
      >
        {selectedClips.map((clip) => (
          <Pressable
            key={clip.id}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${clip.name}`}
            onPress={() => toggle(clip.id)}
          >
            <MediaImage className="w-17 h-17" source={galleryThumbnail(clip, reference)} />
          </Pressable>
        ))}
        {count ? (
          <IconAction
            className="bg-muted-surface rounded-pill"
            icon="more"
            label="Manage selected clips"
            onPress={() => setConfirmClear(true)}
          />
        ) : null}
      </ScrollView>
      {importing ? (
        <MediaImportSheet
          onChoose={(choice) => void chooseFromDevice(choice)}
          onClose={() => setImporting(false)}
        />
      ) : null}
      {confirmClear ? (
        <ConfirmationDialog
          title="Clear selection?"
          message="Your media stays in the library. You can select it again."
          confirmLabel="Clear selection"
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            clear();
            setConfirmClear(false);
          }}
        />
      ) : null}
    </Screen>
  );
}
