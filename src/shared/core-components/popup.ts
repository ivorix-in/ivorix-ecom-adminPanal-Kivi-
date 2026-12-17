/**
 * Look of every popup that opens over the page (menus, dropdown lists): a lifted surface that
 * stands out from the card behind it, in light and in dark. Callers add the position.
 */
export const POPUP_SURFACE =
  'z-30 rounded-[18px] border border-input bg-popover p-2 shadow-[0_18px_44px_rgba(30,34,70,.16)] dark:shadow-[0_18px_44px_rgba(0,0,0,.6)]';

/** A row inside a popup: lilac on hover, so it reads in both themes. */
export const POPUP_ITEM =
  'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none';
