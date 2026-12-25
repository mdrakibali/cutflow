export type ClipRole = 'Main' | 'Retake' | 'Keep';
export type Clip = {
  id: string;
  uri?: string;
  kind?: 'image' | 'video';
  name: string;
  duration: number;
  role: ClipRole;
};
export type Project = { id: string; name: string; clips: Clip[] };
export type CaptionStyle = 'Clean' | 'Highlight' | 'Bold';
export type Caption = { id: string; timestamp: string; text: string };
export type ExportOptions = {
  resolution: string;
  ratio: string;
  frameRate: string;
  fileType: string;
  mode: 'On-device' | 'Cloud';
};
export type Preferences = { language: string; captions: string; export: ExportOptions };
