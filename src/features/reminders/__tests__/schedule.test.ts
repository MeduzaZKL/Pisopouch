import * as Notifications from 'expo-notifications';
import { applyReminders, clearReminders } from '../schedule';

jest.mock('../client', () => ({ loadNotifications: async () => jest.requireMock('expo-notifications') }));
jest.mock('expo-notifications', () => ({
  cancelAllScheduledNotificationsAsync: jest.fn(async () => { mockScheduled.length = 0; }),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async (request) => { mockScheduled.push(request); return 'id'; }),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { WEEKLY: 'weekly' },
}));

const mockScheduled: { trigger: { hour: number } }[] = [];
const settings = { enabled: true, hour: 20, minute: 0, days: [1, 2] as (1 | 2)[] };
beforeEach(() => { mockScheduled.length = 0; jest.clearAllMocks(); });

it('an off request clears a slower pending enable request', async () => {
  let release!: () => void;
  let started!: () => void;
  const entered = new Promise<void>((resolve) => { started = resolve; });
  const gate = new Promise<void>((resolve) => { release = resolve; });
  jest.mocked(Notifications.getPermissionsAsync).mockImplementationOnce(async () => {
    started();
    await gate;
    return { granted: true } as Notifications.NotificationPermissionsStatus;
  });
  const enable = applyReminders(settings);
  await entered;
  const disable = applyReminders({ ...settings, enabled: false });
  release();
  await Promise.all([enable, disable]);
  expect(mockScheduled).toHaveLength(0);
});

it('rapid time changes leave only the last schedule', async () => {
  await Promise.all([applyReminders(settings), applyReminders({ ...settings, hour: 21 }), applyReminders({ ...settings, hour: 22 })]);
  expect(mockScheduled).toHaveLength(2);
  expect(mockScheduled.every((request) => request.trigger.hour === 22)).toBe(true);
});

it('reset clears queued schedules too', async () => {
  await Promise.all([applyReminders(settings), clearReminders()]);
  expect(mockScheduled).toHaveLength(0);
});
