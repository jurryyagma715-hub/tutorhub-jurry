import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { TutoringSession } from '@/types/tutoring';
import { nextSessionStart } from '@/utils/schedule';

/**
 * Local session reminders. Local notifications still work in Expo Go.
 * Every call is guarded because a device can deny permission, and a failed
 * reminder must never block a booking.
 */

const CHANNEL_ID = 'sessions';

export function configureNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Session reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: '#0F2A4A',
  });
}

async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();

  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Schedules a reminder 30 minutes before the next session start.
 * Returns the notification id, or null when the reminder could not be set.
 */
export async function scheduleSessionReminder(session: TutoringSession): Promise<string | null> {
  try {
    await ensureAndroidChannel();

    if (!(await ensurePermission())) {
      return null;
    }

    const start = nextSessionStart(session);
    const reminderAt = new Date(start.getTime() - 30 * 60 * 1000);

    if (reminderAt.getTime() <= Date.now()) {
      return null;
    }

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `${session.subject} starts in 30 minutes`,
        body: `${session.tutor} · ${session.room}`,
        data: { sessionId: session.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderAt,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    return null;
  }
}

export async function cancelSessionReminder(notificationId: string | null): Promise<void> {
  if (notificationId === null) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // The reminder is already gone, so there is nothing left to cancel.
  }
}
