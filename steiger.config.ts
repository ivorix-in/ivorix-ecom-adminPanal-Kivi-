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
    // Project naming: slice segments are `components/`, `hooks/` and `model/` (plus `app/providers`),
    // which Steiger's purpose-based segment naming rules would otherwise reject.
    rules: {
      'fsd/segments-by-purpose': 'off',
      'fsd/no-segmentless-slices': 'off',
    },
  },
]);
