import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  onResolvedThemeChange,
  readThemePreference,
  resolveTheme,
  useTheme,
} from './useTheme';

const platform = vi.hoisted(() => ({ IS_ANDROID: false }));
const windowApi = vi.hoisted(() => ({ setTheme: vi.fn() }));
const apiMock = vi.hoisted(() => ({ androidSetSystemBars: vi.fn() }));

vi.mock('../../config/platform', () => platform);
vi.mock('../../lib/api/client', () => ({ api: apiMock }));
vi.mock('@tauri-apps/api/window', () => ({ getCurrentWindow: () => windowApi }));

type ChangeListener = (event: { matches: boolean }) => void;

/** Installs a controllable `matchMedia` and returns a function that flips the system theme. */
function mockSystemTheme(initialDark: boolean) {
  const listeners = new Set<ChangeListener>();
  window.matchMedia = ((query: string) => ({
    matches: initialDark,
    media: query,
    addEventListener: (_type: string, listener: ChangeListener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: ChangeListener) => listeners.delete(listener),
  })) as unknown as typeof window.matchMedia;
  return (dark: boolean) => listeners.forEach((listener) => listener({ matches: dark }));
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  platform.IS_ANDROID = false;
  windowApi.setTheme.mockReset().mockResolvedValue(undefined);
  apiMock.androidSetSystemBars.mockReset().mockResolvedValue(undefined);
  mockSystemTheme(false);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('readThemePreference', () => {
  it('defaults to system when nothing is stored', () => {
    expect(readThemePreference()).toBe('system');
  });

  it('ignores a junk stored value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    expect(readThemePreference()).toBe('system');
  });

  it('falls back to system when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });
    expect(readThemePreference()).toBe('system');
  });

  it('returns a stored valid value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(readThemePreference()).toBe('dark');
  });
});

describe('resolveTheme', () => {
  it('follows the system only for the system preference', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });
});

describe('applyTheme', () => {
  it('sets data-theme on the document root and notifies subscribers', () => {
    const seen = vi.fn();
    const unsubscribe = onResolvedThemeChange(seen);

    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(seen).toHaveBeenCalledWith('dark');

    unsubscribe();
    applyTheme('light');
    expect(seen).toHaveBeenCalledTimes(1);
  });
});

describe('useTheme', () => {
  it('applies the system theme and switches live when the system changes', () => {
    const setSystemDark = mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());
    expect(document.documentElement.dataset.theme).toBe('light');

    act(() => setSystemDark(true));

    expect(result.current.resolved).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('ignores system changes once a manual choice is made', () => {
    const setSystemDark = mockSystemTheme(false);
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setPreference('light'));

    act(() => setSystemDark(true));

    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('persists the chosen preference and applies it', () => {
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setPreference('dark'));

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(result.current.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('still switches theme when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage unavailable');
    });
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setPreference('dark'));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('sets the native window theme on desktop: null for system, the choice otherwise', () => {
    const { result } = renderHook(() => useTheme());
    expect(windowApi.setTheme).toHaveBeenLastCalledWith(null);

    act(() => result.current.setPreference('dark'));
    expect(windowApi.setTheme).toHaveBeenLastCalledWith('dark');

    act(() => result.current.setPreference('system'));
    expect(windowApi.setTheme).toHaveBeenLastCalledWith(null);
  });

  it('does not touch the native window on Android', () => {
    platform.IS_ANDROID = true;
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setPreference('dark'));

    expect(windowApi.setTheme).not.toHaveBeenCalled();
  });

  it('ignores a failing native window call', () => {
    windowApi.setTheme.mockRejectedValue(new Error('not allowed'));
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setPreference('dark'));

    expect(result.current.resolved).toBe('dark');
  });

  it('tells Android the resolved theme, on mount and on every change', () => {
    platform.IS_ANDROID = true;
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const { result } = renderHook(() => useTheme());
    expect(apiMock.androidSetSystemBars).toHaveBeenLastCalledWith(true);

    act(() => result.current.setPreference('light'));
    expect(apiMock.androidSetSystemBars).toHaveBeenLastCalledWith(false);
  });

  it('never calls the Android system bars command off Android', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderHook(() => useTheme());

    expect(apiMock.androidSetSystemBars).not.toHaveBeenCalled();
  });

  it('ignores a failing Android system bars call', () => {
    platform.IS_ANDROID = true;
    apiMock.androidSetSystemBars.mockRejectedValue(new Error('no plugin'));
    const { result } = renderHook(() => useTheme());

    act(() => result.current.setPreference('dark'));

    expect(result.current.resolved).toBe('dark');
  });
});
