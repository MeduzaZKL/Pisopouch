/** Load native notifications only when used; the scheduler can also use a mocked client in tests. */
export const loadNotifications = () => import('expo-notifications');
