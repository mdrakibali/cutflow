
export const providers = [
  { id: 'groq', name: 'Groq · Whisper V3 Turbo', description: 'Speech-to-text' },
  { id: 'scribe', name: 'ElevenLabs · Scribe', description: 'Speech-to-text' },
  { id: 'gemini', name: 'Gemini', description: 'Video understanding' },
];
export const metrics = [
  { label: 'Latency', unit: 'seconds' },
  { label: 'Accuracy', unit: 'WER %' },
  { label: 'API cost', unit: 'USD/job' },
];

