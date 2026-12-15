// Regenerates, from the backend's OpenAPI spec:
//   1. src/shared/api/schema.d.ts               (types, via openapi-typescript)
//   2. src/shared/api/generated/endpoints.ts    (one plain typed function per operation)
// VITE_OPENAPI_URL may be a URL or a path to a local openapi.json (for example ../ivorix-ecom-backend/openapi/openapi.json).
import { spawnSync } from 'node:child_process';
import { generateEndpoints } from './generate-endpoints.mjs';

const source = process.env.VITE_OPENAPI_URL ?? 'http://localhost:4000/api/v1/openapi.json';
const endpointsFile = 'src/shared/api/generated/endpoints.ts';

const types = spawnSync(`pnpm exec openapi-typescript "${source}" -o src/shared/api/schema.d.ts`, {
  stdio: 'inherit',
  shell: true,
});
if (types.status !== 0) process.exit(types.status ?? 1);

const names = await generateEndpoints(source, endpointsFile);
process.stdout.write(`Generated ${String(names.length)} API functions -> ${endpointsFile}\n`);

const format = spawnSync(`pnpm exec prettier --write ${endpointsFile}`, {
  stdio: 'inherit',
  shell: true,
});
process.exit(format.status ?? 0);
