import { router, usePathname } from 'expo-router';

import { useTheme } from '@/store/themeStore';
import { useCurrentStep } from '@/store/tutorialStore';
import { FloatingTabBar, type TabItem } from '@/components/ui/FloatingTabBar';

const TABS: (TabItem & { href?: '/home' | '/streak' | '/wallet' | '/stats' | '/settings' })[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', enabled: true, href: '/home' },
  { key: 'streak', label: 'Streak', icon: 'flame-outline', enabled: true, href: '/streak' },
  { key: 'wallet', label: 'Wallet', icon: 'wallet-outline', enabled: true, href: '/wallet' },
  { key: 'stats', label: 'Stats', icon: 'stats-chart-outline', enabled: true, href: '/stats' },
  { key: 'settings', label: 'Settings', icon: 'settings-outline', enabled: true, href: '/settings' },
];

const TAB_PATHS = ['/home', '/streak', '/wallet', '/stats', '/settings'];

/**
 * The app's floating navigation bar. It lives in the root layout so it stays put (and its active
 * pill animates) while screens change. It only shows on the five tab screens.
 */
export function MainTabBar() {
  useTheme();
  const pathname = usePathname();
  const step = useCurrentStep();
  if (!TAB_PATHS.some((p) => pathname.startsWith(p))) return null;
  const active = pathname.startsWith('/settings')
    ? 'settings'
    : pathname.startsWith('/streak')
      ? 'streak'
      : pathname.startsWith('/wallet')
      ? 'wallet'
      : pathname.startsWith('/stats')
        ? 'stats'
        : 'home';

  return (
    <FloatingTabBar
      items={TABS}
      activeKey={active}
      pulseKey={step === 'wallet' || step === 'stats' || step === 'streak' ? step : null}
      onSelect={(key) => {
        const tab = TABS.find((t) => t.key === key);
        if (tab?.href && key !== active) router.replace(tab.href);
      }}
    />
  );
}
