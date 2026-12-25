
export const edits = [
  { key: 'silence', label: 'Silence', subtitle: 'Long pauses and dead air' },
  { key: 'retakes', label: 'Retakes', subtitle: 'Repeated lines and false starts' },
  { key: 'fillers', label: 'Filler words', subtitle: 'Um, uh, and repeated fillers' },
  { key: 'captions', label: 'Auto captions', subtitle: 'Generate an editable transcript' },
] as const;
export const options = [
  { key: 'language', label: 'Language', choices: ['Auto-detect', 'English', 'Bangla', 'Spanish'] },
  { key: 'model', label: 'Speech model', choices: ['Whisper V3 Turbo', 'ElevenLabs · Scribe'] },
  { key: 'strength', label: 'Cut strength', choices: ['Gentle', 'Balanced', 'Strong'] },
] as const;

