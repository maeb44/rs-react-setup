import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('возвращает initialValue, если в localStorage пусто', () => {
    const { result } = renderHook(() => useLocalStorage('test_key', ['Москва']));
    expect(result.current[0]).toEqual(['Москва']);
  });

  it('сохраняет новое значение в localStorage и читает его при повторном монтировании', () => {
    const { result, unmount } = renderHook(() => useLocalStorage('test_key', [] as string[]));

    act(() => {
      result.current[1](['Лондон', 'Париж']);
    });

    expect(localStorage.getItem('test_key')).toBe(JSON.stringify(['Лондон', 'Париж']));

    unmount();
    const { result: reloadedResult } = renderHook(() =>
      useLocalStorage('test_key', [] as string[]),
    );
    expect(reloadedResult.current[0]).toEqual(['Лондон', 'Париж']);
  });
});
