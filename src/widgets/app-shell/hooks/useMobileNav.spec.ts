import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useMobileNav } from './useMobileNav';

describe('useMobileNav', () => {
  it('starts closed, opens and closes on request', () => {
    const { result } = renderHook(() => useMobileNav());
    expect(result.current.open).toBe(false);

    act(() => {
      result.current.show();
    });
    expect(result.current.open).toBe(true);

    act(() => {
      result.current.hide();
    });
    expect(result.current.open).toBe(false);
  });

  it('closes on Escape', () => {
    const { result } = renderHook(() => useMobileNav());
    act(() => {
      result.current.show();
    });

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });

    expect(result.current.open).toBe(false);
  });

  it('ignores other keys', () => {
    const { result } = renderHook(() => useMobileNav());
    act(() => {
      result.current.show();
    });

    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    });

    expect(result.current.open).toBe(true);
  });
});
