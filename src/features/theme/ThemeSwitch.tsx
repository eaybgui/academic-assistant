import type { ResolvedTheme } from './useTheme';

const SUN = (
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
  </>
);
const MOON = <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />;

export interface ThemeSwitchProps {
  resolved: ResolvedTheme;
  onChange: (theme: ResolvedTheme) => void;
}

/** Light/dark switch: on means dark. Flipping it asks for the opposite of the theme currently shown. */
export default function ThemeSwitch({ resolved, onChange }: ThemeSwitchProps) {
  const dark = resolved === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title="Dark mode"
      onClick={() => onChange(dark ? 'light' : 'dark')}
      className="inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-theme-track transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 motion-reduce:transition-none"
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full bg-theme-knob text-theme-icon shadow-sm transition-transform duration-200 motion-reduce:transition-none ${
          dark ? 'translate-x-[22px]' : 'translate-x-0.5'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5"
          aria-hidden="true"
        >
          {dark ? MOON : SUN}
        </svg>
      </span>
    </button>
  );
}
