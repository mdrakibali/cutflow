import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Action } from '@/components/ui/action';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Copy } from '@/components/ui/copy';
import { Pill } from '@/components/ui/pill';
import { Row } from '@/components/ui/row';
import { COLORS } from '@/constants/design-tokens';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import { ROLE_OPTIONS } from '@/features/media/constants/clip-roles';
import type { ClipActionsSheetProps } from '@/features/media/types/media';
import { classes } from '@/utils/classes';
import { validateClipRange } from '@/utils/project-operations';

export function ClipActionsSheet({
  clip,
  onClose,
  onRoleChange,
  onRename,
  onRemove,
}: ClipActionsSheetProps) {
  const [name, setName] = useState(clip.name);
  const [editing, setEditing] = useState(false);
  const trimmed = name.trim();
  const canSave = trimmed.length > 0 && trimmed !== clip.name;
  const maxDuration = clip.sourceDuration ?? clip.duration;
  const rangeError =
    typeof clip.trimStart === 'number' && typeof clip.trimEnd === 'number'
      ? validateClipRange(clip.trimStart, clip.trimEnd, maxDuration)
      : undefined;

  return (
    <BottomSheet
      title={editing ? 'Rename clip' : clip.name}
      closeLabel={editing ? 'Cancel' : 'Done'}
      dismissible={!editing || name === clip.name}
      onClose={onClose}
    >
      {(dismiss) => (
        <View className="gap-3 pt-2">
          {editing ? (
            <>
              <Copy variant="label">Clip name</Copy>
              <TextInput
                className={classes(
                  'min-h-12 rounded-surface border border-input bg-white px-3 font-body text-base text-ink focus:border-primary',
                  FOCUS_OUTLINE,
                )}
                accessibilityLabel="Clip name"
                autoFocus
                value={name}
                maxLength={80}
                onChangeText={setName}
                placeholder="Enter a clip name"
                placeholderTextColor={COLORS.secondary}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (canSave) dismiss(() => onRename(trimmed));
                }}
              />
              <Action
                label="Save name"
                disabled={!canSave}
                onPress={() => dismiss(() => onRename(trimmed))}
              />
            </>
          ) : (
            <>
              <Copy variant="label">Clip role</Copy>
              <Row className="flex-wrap gap-2">
                {ROLE_OPTIONS.map((role) => (
                  <Pill
                    key={role}
                    label={role}
                    mood={clip.role === role ? 'brand' : 'neutral'}
                    active={clip.role === role}
                    onPress={() => dismiss(() => onRoleChange(role))}
                  />
                ))}
              </Row>
              {rangeError ? (
                <Copy variant="caption" className="text-error">
                  {rangeError}
                </Copy>
              ) : null}
              <Action label="Rename clip" kind="secondary" onPress={() => setEditing(true)} />
              <Action label="Remove clip" kind="destructive" onPress={() => dismiss(onRemove)} />
            </>
          )}
        </View>
      )}
    </BottomSheet>
  );
}
