export type ClipRole = 'Main' | 'Retake' | 'Keep';
export type ProjectStatus = 'draft' | 'ready' | 'archived';
export type ProjectSort = 'updated' | 'created' | 'name' | 'duration';
export type ExportQuality = 'Standard' | 'High';

export type Clip = {
  id: string;
  uri?: string;
  kind?: 'image' | 'video';
  name: string;
  duration: number;
  sourceDuration?: number;
  trimStart?: number;
  trimEnd?: number;
  fileSize?: number;
  mimeType?: string;
  width?: number;
  height?: number;
  role: ClipRole;
};

export type CaptionStyle = 'Clean' | 'Highlight' | 'Bold';

export type Caption = {
  id: string;
  timestamp: string;
  startMs?: number;
  endMs?: number;
  text: string;
};

export type ExportOptions = {
  resolution: string;
  ratio: string;
  frameRate: string;
  fileType: string;
  mode: 'On-device' | 'Cloud';
  quality?: ExportQuality;
  filename?: string;
};

export type Project = {
  id: string;
  name: string;
  clips: Clip[];
  schemaVersion?: number;
  status?: ProjectStatus;
  aspectRatio?: string;
  thumbnailUri?: string;
  createdAt?: number;
  updatedAt?: number;
  captions?: Caption[];
  captionStyle?: CaptionStyle;
  exportConfig?: ExportOptions;
};

export type ProjectSnapshot = {
  schemaVersion: number;
  projects: Project[];
  activeId?: string;
};

export type Preferences = { language: string; captions: string; export: ExportOptions };
