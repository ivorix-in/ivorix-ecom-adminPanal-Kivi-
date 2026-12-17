/**
 * Builds the FormData for a multipart request. Used by the generated endpoint functions
 * (see scripts/generate-endpoints.mjs). Files and blobs are sent as they are, everything else as text;
 * empty values are left out.
 */
export function toFormData(body: unknown): FormData {
  const form = new FormData();
  if (typeof body !== 'object' || body === null) return form;
  for (const [name, value] of Object.entries(body)) {
    if (value === undefined || value === null) continue;
    if (isBlob(value)) form.append(name, value);
    else form.append(name, String(value));
  }
  return form;
}

/** A File or Blob. Checked by shape, because `instanceof` fails across windows (iframes, test environments). */
function isBlob(value: unknown): value is Blob {
  return (
    typeof value === 'object' &&
    value !== null &&
    'arrayBuffer' in value &&
    typeof value.arrayBuffer === 'function' &&
    'type' in value &&
    typeof value.type === 'string'
  );
}
