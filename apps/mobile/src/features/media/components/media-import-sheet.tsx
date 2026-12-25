import { Platform, View } from 'react-native';

import { Action } from '@/components/ui/action';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { FILTERS } from '@/features/media/constants/media-filters';
import type { MediaImportSheetProps } from '@/features/media/types/media';

export function MediaImportSheet({ onChoose, onClose }: MediaImportSheetProps) {
  return (
    <BottomSheet title="Choose media to import" closeLabel="Cancel" onClose={onClose}>
      {(dismiss) => (
        <View className="gap-2 pt-2">
          {FILTERS.map((filter) => (
            <Action
              key={filter}
              label={`Browse ${filter.toLowerCase()}`}
              kind="secondary"
              onPress={() => {
                if (Platform.OS === 'web') {
                  onChoose(filter);
                  dismiss();
                } else {
                  dismiss(() => onChoose(filter));
                }
              }}
            />
          ))}
        </View>
      )}
    </BottomSheet>
  );
}
