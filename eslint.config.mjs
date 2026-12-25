import eslint from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import expo from 'eslint-config-expo/flat.js';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    '**/dist/**',
    '**/coverage/**',
    '**/.expo/**',
    '**/.wrangler/**',
    'apps/mobile/android/**',
    'apps/mobile/ios/**',
    'apps/mobile/expo-env.d.ts',
  ]),
  {
    files: ['eslint.config.mjs'],
    extends: [eslint.configs.recommended],
  },
  {
    files: ['apps/mobile/**/*.{ts,tsx}'],
    extends: [expo],
    settings: {
      'import/resolver': {
        typescript: { project: 'apps/mobile/tsconfig.json' },
      },
    },
  },
  {
    files: ['apps/api/**/*.ts', 'packages/**/*.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.recommended],
  },
]);
