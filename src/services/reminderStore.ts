import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local notification ids live on this device, so they are kept in AsyncStorage
 * next to the booking id. They are not user data and never go to Supabase.
 */

const REMINDERS_KEY = 'tutorhub.reminders.v1';

type ReminderMap = Record<string, string>;

async function readMap(): Promise<ReminderMap> {
  const raw = await AsyncStorage.getItem(REMINDERS_KEY);

  if (raw === null) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }

    const result: ReminderMap = {};

    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string') {
        result[key] = value;
      }
    }

    return result;
  } catch {
    return {};
  }
}

async function writeMap(map: ReminderMap): Promise<void> {
  await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(map));
}

export async function getReminderId(bookingId: string): Promise<string | null> {
  const map = await readMap();
  return map[bookingId] ?? null;
}

export async function setReminderId(bookingId: string, notificationId: string): Promise<void> {
  const map = await readMap();
  map[bookingId] = notificationId;
  await writeMap(map);
}

/** Removes and returns the saved notification id for a booking. */
export async function takeReminderId(bookingId: string): Promise<string | null> {
  const map = await readMap();
  const reminderId = map[bookingId] ?? null;

  if (reminderId !== null) {
    delete map[bookingId];
    await writeMap(map);
  }

  return reminderId;
}
