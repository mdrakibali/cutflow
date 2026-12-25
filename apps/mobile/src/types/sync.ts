export type SyncStatus = 'local' | 'pending' | 'synced' | 'conflict' | 'error';

export type ProjectSyncState = {
  projectId: string;
  status: SyncStatus;
  remoteRevision?: number;
  lastSyncedAt?: string;
  errorMessage?: string;
};
