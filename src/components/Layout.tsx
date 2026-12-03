import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { EMAIL_FEATURES_ENABLED } from '../config/features';
import { IS_ANDROID } from '../config/platform';
import { useAndroidBack } from '../features/shell/useAndroidBack';
import ThemeSwitch from '../features/theme/ThemeSwitch';
import { useTheme } from '../features/theme/useTheme';
import { api } from '../lib/api/client';
import { queryKeys } from '../lib/api/queryKeys';
import BottomTabBar from './BottomTabBar';
import { ChevronLeftIcon, ChevronRightIcon } from './navIcons';
import { ANNOUNCEMENTS_PATH, visibleNavItems, type NavItemConfig } from './navItems';

const ANNOUNCEMENTS_DISABLED_TITLE = 'Add a university and track courses first';
const COLLAPSED_STORAGE_KEY = 'academic-assistant.sidebar-collapsed';

function readCollapsedPreference(): boolean {
  try {
    return localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeCollapsedPreference(collapsed: boolean) {
  try {
    localStorage.setItem(COLLAPSED_STORAGE_KEY, String(collapsed));
  } catch {
    // Storage unavailable: the preference just won't persist.
  }
}

interface SidebarNavItemProps {
  item: NavItemConfig;
  collapsed: boolean;
  unseenCount?: number;
  disabled?: boolean;
}

function SidebarNavItem({ item, collapsed, unseenCount, disabled = false }: SidebarNavItemProps) {
  const { to, label, end, Icon } = item;
  const showBadge = to === ANNOUNCEMENTS_PATH && Boolean(unseenCount);

  const content = (
    <>
      <span className="relative flex">
        <Icon />
        {showBadge && collapsed ? (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-600"
          />
        ) : null}
      </span>
      <span className={collapsed ? 'sr-only' : 'flex-1'}>{label}</span>
      {showBadge && !collapsed ? (
        <span className="rounded-full bg-danger-fill px-1.5 text-xs font-medium text-on-danger-fill">{unseenCount}</span>
      ) : null}
      {showBadge && collapsed ? <span className="sr-only">{unseenCount} unseen</span> : null}
    </>
  );

  if (disabled) {
    return (
      <span
        aria-disabled="true"
        title={ANNOUNCEMENTS_DISABLED_TITLE}
        className="flex cursor-not-allowed items-center gap-3 rounded px-2 py-1.5 text-sm text-neutral-400"
      >
        {content}
      </span>
    );
  }

  return (
    <NavLink
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded px-2 py-1.5 text-sm ${
          isActive ? 'bg-fill text-on-fill' : 'text-neutral-700 hover:bg-neutral-100'
        }`
      }
    >
      {content}
    </NavLink>
  );
}

export interface LayoutProps {
  children: ReactNode;
}

/**
 * App shell: collapsible sidebar navigation plus a content outlet. The Announcements
 * link shows an unseen-results badge fed by `getDashboard('upcoming')` and is disabled
 * until at least one course is tracked (`getUniversities`). When a query fails (e.g.
 * rendered outside Tauri, in plain-browser dev or tests without a mocked backend) the
 * layout still renders normally, just without the badge and with Announcements enabled.
 * The collapsed preference is kept in `localStorage`.
 */
export default function Layout({ children }: LayoutProps) {
  useAndroidBack();
  const { resolved, setPreference } = useTheme();
  const [collapsed, setCollapsed] = useState(readCollapsedPreference);
  const { data } = useQuery({
    queryKey: queryKeys.dashboard('upcoming'),
    queryFn: () => api.getDashboard('upcoming'),
    enabled: EMAIL_FEATURES_ENABLED,
    retry: false,
  });

  const { data: universities } = useQuery({
    queryKey: queryKeys.universities,
    queryFn: api.getUniversities,
    enabled: EMAIL_FEATURES_ENABLED,
    retry: false,
  });

  const unseenCount = data?.counts.newTotal;
  const announcementsDisabled =
    universities !== undefined && universities.reduce((sum, u) => sum + u.courses.tracked, 0) === 0;

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    writeCollapsedPreference(next);
  }

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <nav
        className={`sticky top-0 h-screen shrink-0 overflow-y-auto border-r border-neutral-200 bg-white px-3 py-4 transition-[width] ${
          collapsed ? 'w-16' : 'w-64'
        }${IS_ANDROID ? ' hidden md:block' : ''}`}
      >
        <div className="flex h-full flex-col">
          <div className={`mb-4 flex items-center ${collapsed ? 'flex-col gap-2' : 'justify-between gap-2'}`}>
            {collapsed ? null : <p className="whitespace-nowrap px-2 text-sm font-semibold text-neutral-900">Academic Assistant</p>}
            <div className={`flex items-center ${collapsed ? 'flex-col gap-2' : 'gap-1.5'}`}>
              {collapsed ? null : <ThemeSwitch resolved={resolved} onChange={setPreference} />}
              <button
                type="button"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!collapsed}
                onClick={toggleCollapsed}
                className="rounded p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
              </button>
              {collapsed ? <ThemeSwitch resolved={resolved} onChange={setPreference} /> : null}
            </div>
          </div>
          <ul className="space-y-1">
            {visibleNavItems().map((item) => (
              <li key={item.to}>
                <SidebarNavItem
                  item={item}
                  collapsed={collapsed}
                  unseenCount={unseenCount}
                  disabled={item.to === ANNOUNCEMENTS_PATH && announcementsDisabled}
                />
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <main className={`min-w-0 flex-1 ${IS_ANDROID ? 'px-4 pb-24 pt-6 md:px-8 md:pb-6' : 'px-8 py-6'}`}>{children}</main>
      {IS_ANDROID ? <BottomTabBar /> : null}
    </div>
  );
}
