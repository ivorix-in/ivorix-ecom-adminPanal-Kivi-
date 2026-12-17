/** How many rows a table can show per page. The backend allows up to 100. */
export const PAGE_SIZES = [10, 20, 50, 100] as const;

export const DEFAULT_PAGE_SIZE = PAGE_SIZES[0];

/** The page size from a URL value; anything that is not one of the offered sizes gives the default. */
export function parsePageSize(value: string | null): number {
  const size = Number(value);
  return PAGE_SIZES.find((allowed) => allowed === size) ?? DEFAULT_PAGE_SIZE;
}
