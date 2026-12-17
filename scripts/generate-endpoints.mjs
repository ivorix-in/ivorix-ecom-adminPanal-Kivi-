// Generates src/shared/api/generated/<tag>.endpoints.ts: one plain, typed function per API operation,
// grouped by OpenAPI tag (brands, categories, ...), read from the backend's OpenAPI spec. Run through `pnpm gen:api`; never edit the output by hand.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const METHODS = ['get', 'post', 'put', 'patch', 'delete'];

async function loadSpec(source) {
  if (/^https?:\/\//.test(source)) {
    const response = await fetch(source);
    if (!response.ok) throw new Error(`Cannot fetch ${source}: ${String(response.status)}`);
    return response.json();
  }
  return JSON.parse(await readFile(source, 'utf8'));
}

const pascal = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/** operationId when the spec has one, else method + path: POST /admin/auth/login -> postAdminAuthLogin. */
function functionName(method, route, operation) {
  if (operation.operationId) return operation.operationId;
  const words = route
    .split('/')
    .filter(Boolean)
    .map((segment) => {
      const param = /^\{(.+)\}$/.exec(segment);
      const text = param ? `By-${param[1]}` : segment;
      return text
        .split(/[^a-zA-Z0-9]+/)
        .filter(Boolean)
        .map(pascal)
        .join('');
    });
  return method + words.join('');
}

function successResponse(operation) {
  const code = Object.keys(operation.responses ?? {}).find((c) => /^2\d\d$/.test(c));
  if (!code) return null;
  const schema = operation.responses[code].content?.['application/json']?.schema;
  return {
    code,
    hasBody: Boolean(schema),
    // `{ data }` is unwrapped to its content; a list `{ data, meta }` is kept whole, so the page info is not lost.
    wrapsData: Boolean(schema?.properties?.data) && !schema?.properties?.meta,
  };
}

/** Follows a `#/components/schemas/X` reference, if the schema is one. */
function resolveSchema(spec, schema) {
  const ref = schema?.$ref;
  if (typeof ref !== 'string') return schema;
  return ref
    .replace(/^#\//, '')
    .split('/')
    .reduce((node, part) => node?.[part], spec);
}

function generateFunction(spec, method, route, operation) {
  const name = functionName(method, route, operation);
  const op = `paths['${route}']['${method}']`;
  const args = [];
  const callOptions = [];

  if ((operation.parameters ?? []).length > 0) {
    args.push(`params: ${op}['parameters']`);
    callOptions.push('params');
  }
  const jsonBody = operation.requestBody?.content?.['application/json'];
  if (jsonBody) {
    const required = operation.requestBody.required !== false;
    args.push(
      `body${required ? '' : '?'}: NonNullable<${op}['requestBody']>['content']['application/json']`,
    );
    callOptions.push(required ? 'body' : 'body: body as never');
  }

  // Multipart forms: openapi-typescript types a binary part as `string`, but a caller passes a
  // File or Blob, so those parts are retyped. toFormData builds the FormData that is sent.
  const multipart = operation.requestBody?.content?.['multipart/form-data'];
  let usesFormData = false;
  if (multipart) {
    usesFormData = true;
    const required = operation.requestBody.required !== false;
    const form = `NonNullable<${op}['requestBody']>['content']['multipart/form-data']`;
    const properties = resolveSchema(spec, multipart.schema)?.properties ?? {};
    const files = Object.keys(properties).filter(
      (name) => resolveSchema(spec, properties[name])?.format === 'binary',
    );
    const type =
      files.length > 0
        ? `Omit<${form}, ${files.map((name) => `'${name}'`).join(' | ')}> & { ${files.map((name) => `${name}: Blob`).join('; ')} }`
        : form;
    args.push(`body${required ? '' : '?'}: ${type}`);
    callOptions.push('body: body as never', 'bodySerializer: toFormData');
  }

  const ok = successResponse(operation);
  let returns = 'void';
  let tail = '';
  if (ok?.hasBody) {
    const base = `${op}['responses'][${ok.code}]['content']['application/json']`;
    returns = ok.wrapsData ? `${base}['data']` : base;
    tail = ok.wrapsData ? 'return response.data;' : 'return response;';
  }

  const options = callOptions.length > 0 ? `, { ${callOptions.join(', ')} }` : '';
  const call = `api.${method.toUpperCase()}('${route}'${options})`;
  const body = ok?.hasBody
    ? `const response = await unwrap(${call});\n  ${tail}`
    : `await unwrap(${call});`;
  const summary = operation.summary ? ` - ${operation.summary}` : '';

  return {
    name,
    usesFormData,
    code: `/** ${method.toUpperCase()} ${route}${summary} */
export async function ${name}(${args.join(', ')}): Promise<${returns}> {
  ${body}
}
`,
  };
}

const kebab = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** One file per OpenAPI tag ("Brands" -> brands.endpoints.ts); operations without a tag go to other. */
const groupOf = (operation) => {
  const tag = operation.tags?.[0];
  return (tag && kebab(tag)) || 'other';
};

const HEADER =
  '// AUTO-GENERATED by `pnpm gen:api` from the backend OpenAPI spec. Do not edit by hand.';

/**
 * Writes one `<group>.endpoints.ts` per tag and an `index.ts` that re-exports them all, into `outDir`.
 * Files from an earlier run that are no longer needed are removed. Returns the function names and files.
 */
export async function generateEndpoints(source, outDir) {
  const spec = await loadSpec(source);
  const groups = new Map();
  for (const [route, item] of Object.entries(spec.paths ?? {})) {
    for (const method of METHODS) {
      if (!item[method]) continue;
      const group = groupOf(item[method]);
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(generateFunction(spec, method, route, item[method]));
    }
  }
  const names = [...groups.values()].flat().map((f) => f.name);
  if (new Set(names).size !== names.length) throw new Error('Duplicate operation function names');

  await mkdir(outDir, { recursive: true });
  // Everything in this folder is generated: drop the old output so a removed tag leaves no stale file.
  for (const file of await readdir(outDir)) {
    if (file === 'index.ts' || file === 'endpoints.ts' || file.endsWith('.endpoints.ts')) {
      await rm(path.join(outDir, file));
    }
  }

  const files = [];
  for (const [group, functions] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
    const file = `${group}.endpoints.ts`;
    const content = `${HEADER}
import { api } from '../client';
import { unwrap } from '../errors';${functions.some((f) => f.usesFormData) ? "\nimport { toFormData } from '../form-data';" : ''}
import type { paths } from '../schema';

${functions.map((f) => f.code).join('\n')}`;
    await writeFile(path.join(outDir, file), content, 'utf8');
    files.push(file);
  }

  const index = `${HEADER}
${files.map((file) => `export * from './${file.replace(/\.ts$/, '')}';`).join('\n')}
`;
  await writeFile(path.join(outDir, 'index.ts'), index, 'utf8');
  return { names, files: [...files, 'index.ts'] };
}
