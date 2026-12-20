/** 32 characters without look-alikes (no l, o, 0, 1), so a byte maps onto them evenly. */
const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

/** A random temporary password (80 bits). */
export function generatePassword(length = 16): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => ALPHABET.charAt(byte % ALPHABET.length)).join('');
}
