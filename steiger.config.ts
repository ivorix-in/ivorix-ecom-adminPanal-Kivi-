import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // The docs (ARCHITECTURE.md) put entities/features in their own slices up front, even while
    // only one page uses them; they are reused as soon as more screens land.
    rules: { 'fsd/insignificant-slice': 'off' },
  },
  {
    // CLAUDE.md names the app segment `providers/`.
    files: ['./src/app/**'],
    rules: { 'fsd/segments-by-purpose': 'off' },
  },
  {
    // shadcn/ui components are generated into shared/ui as flat files.
    files: ['./src/shared/ui/**'],
    rules: { 'fsd/segments-by-purpose': 'off' },
  },
]);
