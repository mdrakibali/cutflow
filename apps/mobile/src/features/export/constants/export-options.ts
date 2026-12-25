export const FIELDS = [
  { label: 'Resolution', key: 'resolution', choices: ['720p', '1080p', '4K'] },
  { label: 'Aspect ratio', key: 'ratio', choices: ['9:16', '16:9', '1:1'] },
  { label: 'Frame rate', key: 'frameRate', choices: ['24 fps', '30 fps', '60 fps'] },
  { label: 'File type', key: 'fileType', choices: ['MP4', 'MOV'] },
  { label: 'Quality', key: 'quality', choices: ['Standard', 'High'] },
] as const;

export const MODES = [
  { name: 'On-device', detail: 'Recommended · Original files stay local' },
  { name: 'Cloud', detail: 'For complex or larger edits' },
] as const;
