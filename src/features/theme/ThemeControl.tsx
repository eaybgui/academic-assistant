import type { ReactNode } from 'react';
import type { ThemePreference } from './useTheme';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const ICON_PATHS: Record<ThemePreference, ReactNode> = {
  system: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  dark: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />,
};

function ThemeIcon({ preference }: { preference: ThemePreference }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      {ICON_PATHS[preference]}
    </svg>
  );
}

function labelOf(preference: ThemePreference): string {
  return OPTIONS.find((option) => option.value === preference)?.label ?? 'System';
}

function nextPreference(preference: ThemePreference): ThemePreference {
  const index = OPTIONS.findIndex((option) => option.value === preference);
  return OPTIONS[(index + 1) % OPTIONS.length].value;
}

export interface ThemeControlProps {
  preference: ThemePreference;
  onChange: (preference: ThemePreference) => void;
  collapsed: boolean;
}

/** Theme picker for the sidebar: three radios, or one cycling icon button when the sidebar is collapsed. */
export default function ThemeControl({ preference, onChange, collapsed }: ThemeControlProps) {
  if (collapsed) {
    const current = labelOf(preference);
    return (
      <button
        type="button"
        aria-label={`Theme: ${current}`}
        title={`Theme: ${current}`}
        onClick={() => onChange(nextPreference(preference))}
        className="mx-auto flex rounded p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
      >
        <ThemeIcon preference={preference} />
      </button>
    );
  }

  return (
    <div role="radiogroup" aria-label="Theme" className="flex rounded border border-neutral-300 p-0.5 text-xs">
      {OPTIONS.map(({ value, label }) => {
        const checked = value === preference;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={checked}
            onClick={() => onChange(value)}
            className={`flex-1 rounded px-1.5 py-1 ${
              checked ? 'bg-neutral-900 text-white' : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
