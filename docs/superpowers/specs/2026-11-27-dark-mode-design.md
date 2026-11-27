# Dark mode: design (short)

Date: 2026-11-27 · Status: requested by the user ("add dark mode now, go ahead, then publish release. Make sure it is a soft dark mode"). Choices below marked "my call" were stated to the user in chat.

## Intent

A comfortable dark appearance for the desktop and Android apps. "Soft" means low glare: dark greys rather than black, slightly dimmed light text rather than pure white, and calmer status colours.

## Decisions

- **Follows the system by default** (my call): Windows light/dark on the desktop, Android dark theme on the tablet and phone.
- **Manual choice** (my call): a three-way **Theme: System / Light / Dark** control at the bottom of the sidebar.
  - It shows on the desktop and on tablets, wherever the sidebar is shown.
  - Phones use the bottom tab bar, so they follow the system setting.
  - The choice is remembered on that device (`localStorage`, key `academic-assistant.theme`, values `system | light | dark`, default `system`).
- **Soft palette** (my call):
  - No `#000` and no `#fff` anywhere in dark mode.
  - Page background about `#1c1e22`, cards and panels about `#25282d`, borders about `#373b42`.
  - Main text about `#e2e4e8`, muted text in mid greys.
  - Status colours (red, amber, green, blue, violet) are desaturated, lighter shades for text and dots, and low-opacity dark tints for chips and banners.
  - Body text must still meet WCAG AA (contrast 4.5:1 or more against its background).
- **Every screen** gets it: Dashboard, Calendar, Marks, Universities, all dialogs, the details panel, the sign-in banner, the tab bar and sidebar. Form controls (checkboxes, date inputs, scrollbars) use the dark native style (`color-scheme: dark`).
- **Window chrome:**
  - On the desktop, the window title bar follows the chosen theme.
  - On Android, the status bar and gesture/navigation area match the app background, with icons that stay readable.
  - The university login pages inside the sign-in screen keep their own look.

## Approaches

1. **Remap Tailwind's colour variables under a dark theme attribute (chosen).** Tailwind v4 utilities read CSS variables (`--color-neutral-50`, `--color-white`, `--color-red-600`, …). Redefining the shades the app uses under `:root[data-theme="dark"]` darkens every screen from one stylesheet. There is no per-component change, so nothing can be missed and the desktop light mode stays byte-for-byte the same. Exceptions are handled where inversion is wrong, such as the dialog backdrop, which must stay a dark veil.
2. **Add `dark:` variants to every class:** rejected. Hundreds of edits across every component, easy to miss one, and noisy diffs.
3. **Refactor to semantic colour tokens first:** rejected as a larger refactor than the feature needs.

## Non-goals

No per-screen theme settings, scheduled switching, or extra themes. The email screens stay hidden as today; they inherit the palette anyway.
