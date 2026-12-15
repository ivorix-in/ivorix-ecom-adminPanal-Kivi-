// Regenerates src/shared/api/schema.d.ts from the backend's OpenAPI spec.
// VITE_OPENAPI_URL may be a URL or a path to a local openapi.json (for example ../ivorix-ecom-backend/openapi/openapi.json).
import { spawnSync } from 'node:child_process';

const source = process.env.VITE_OPENAPI_URL ?? 'http://localhost:4000/api/v1/openapi.json';
const result = spawnSync(
  'pnpm',
  ['exec', 'openapi-typescript', source, '-o', 'src/shared/api/schema.d.ts'],
  { stdio: 'inherit', shell: true },
);
process.exit(result.status ?? 1);
