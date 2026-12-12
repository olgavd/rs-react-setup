import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('reads initial, stored, and malformed JSON values safely', () => {
    const emptyHook = renderHook(() => useLocalStorage('empty_key', ['a']));
    expect(emptyHook.result.current[0]).toEqual(['a']);

    window.localStorage.setItem('valid_key', JSON.stringify({ count: 5 }));
    const validHook = renderHook(() => useLocalStorage('valid_key', { count: 0 }));
    expect(validHook.result.current[0]).toEqual({ count: 5 });

    window.localStorage.setItem('broken_key', '{invalid');
    const brokenHook = renderHook(() => useLocalStorage('broken_key', 'fallback'));
    expect(brokenHook.result.current[0]).toBe('fallback');
  });

  it('updates state and persists value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('counter', 1));

    act(() => {
      result.current[1]((prev) => prev + 2);
    });

    expect(result.current[0]).toBe(3);
    expect(window.localStorage.getItem('counter')).toBe('3');
  });
});
