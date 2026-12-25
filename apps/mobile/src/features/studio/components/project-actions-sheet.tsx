import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Action } from '@/components/ui/action';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Copy } from '@/components/ui/copy';
import { COLORS } from '@/constants/design-tokens';
import { FOCUS_OUTLINE } from '@/constants/focus-outline';
import type { ProjectActionsSheetProps } from '@/features/studio/types/studio';
import { classes } from '@/utils/classes';

export function ProjectActionsSheet({
  project,
  reference,
  onClose,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}: ProjectActionsSheetProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(project.name);
  const nextName = name.trim();
  const canSave = nextName.length > 0 && nextName !== project.name;

  return (
    <BottomSheet
      title={editing ? 'Rename project' : project.name}
      closeLabel={editing ? 'Cancel' : 'Done'}
      dismissible={!editing || name === project.name}
      onClose={onClose}
    >
      {(dismiss) => (
        <View className="gap-2 pt-2">
          {editing ? (
            <>
              <Copy variant="label">Project name</Copy>
              <TextInput
                className={classes(
                  'min-h-12 rounded-surface border border-input bg-white px-3 font-body text-base text-ink focus:border-primary',
                  FOCUS_OUTLINE,
                )}
                accessibilityLabel="Project name"
                autoFocus
                value={name}
                maxLength={80}
                onChangeText={setName}
                placeholder="Enter a project name"
                placeholderTextColor={COLORS.secondary}
                returnKeyType="done"
                onSubmitEditing={() => {
                  if (canSave) dismiss(() => onRename(nextName));
                }}
              />
              <Action
                label="Save name"
                disabled={!canSave}
                onPress={() => dismiss(() => onRename(nextName))}
              />
            </>
          ) : (
            <>
              <Action label="Edit project" onPress={() => dismiss(onOpen)} />
              {!reference ? (
                <>
                  <Action
                    label="Rename project"
                    kind="secondary"
                    onPress={() => setEditing(true)}
                  />
                  <Action
                    label="Duplicate project"
                    kind="secondary"
                    onPress={() => dismiss(onDuplicate)}
                  />
                  <Action
                    label="Delete project"
                    kind="destructive"
                    onPress={() => dismiss(onDelete)}
                  />
                </>
              ) : null}
            </>
          )}
        </View>
      )}
    </BottomSheet>
  );
}
