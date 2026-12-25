import type { ReactNode } from 'react';

export type DismissSheet = (afterClose?: () => void) => boolean;

export type BottomSheetProps = {
  title: string;
  children: (dismiss: DismissSheet) => ReactNode;
  onClose: () => void;
  closeLabel?: string;
  dismissible?: boolean;
};

export type ConfirmationDialogProps = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};
