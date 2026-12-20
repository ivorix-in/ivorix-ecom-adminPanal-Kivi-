import { describe, expect, it } from 'vitest';
import { generatePassword } from './password';

describe('generatePassword', () => {
  it('makes a new readable password every time, long enough for the API', () => {
    const first = generatePassword();
    expect(first).toMatch(/^[a-km-np-z2-9]{16}$/);
    expect(generatePassword()).not.toBe(first);
  });
});
