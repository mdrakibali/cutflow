
export const preferenceChoices = {
  language: { title: 'App language', choices: ['English'] },
  captions: { title: 'Caption language', choices: ['Auto', 'English', 'Bangla', 'Spanish'] },
  export: {
    title: 'Default export',
    choices: ['720p · MP4 · 30 fps', '1080p · MP4 · 30 fps', '4K · MP4 · 30 fps'],
  },
  rendering: { title: 'Rendering mode', choices: ['On-device', 'Cloud'] },
} as const;
