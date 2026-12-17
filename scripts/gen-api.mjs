// Regenerates, from the backend's OpenAPI spec:
//   1. src/shared/api/schema.d.ts               (types, via openapi-typescript)
//   2. src/shared/api/generated/*.endpoints.ts  (one plain typed function per operation, one file per tag)
// VITE_OPENAPI_URL may be a URL or a path to a local openapi.json (for example ../ivorix-ecom-backend/openapi/openapi.json).
import { spawnSync } from 'node:child_process';
import { generateEndpoints } from './generate-endpoints.mjs';

const source = process.env.VITE_OPENAPI_URL ?? 'http://localhost:4000/api/v1/openapi.json';
const endpointsDir = 'src/shared/api/generated';

const types = spawnSync(`pnpm exec openapi-typescript "${source}" -o src/shared/api/schema.d.ts`, {
  stdio: 'inherit',
  shell: true,
});
if (types.status !== 0) process.exit(types.status ?? 1);

const { names, files } = await generateEndpoints(source, endpointsDir);
process.stdout.write(
  `Generated ${String(names.length)} API functions in ${String(files.length - 1)} files -> ${endpointsDir}\n`,
);

const format = spawnSync(`pnpm exec prettier --write ${endpointsDir}`, {
  stdio: 'inherit',
  shell: true,
});
process.exit(format.status ?? 0);
