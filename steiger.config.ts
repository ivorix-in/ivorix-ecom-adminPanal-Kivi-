import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // shadcn/ui components are generated into shared/ui as flat files.
    files: ['./src/shared/ui/**'],
    rules: { 'fsd/segments-by-purpose': 'off' },
  },
]);
