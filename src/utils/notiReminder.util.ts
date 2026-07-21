import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getMealOption } from '@/constants/reminder.constants';
import { Reminder } from '@/screen/reminder/models/getReminderResponse.model';
import { setEnableReminderService } from '@/screen/reminder/services/setEnableReminder.service';

const REMINDER_CHANNEL_ID = 'meal-reminders';

const getNotificationIdentifier = (reminderId: number) => `meal_reminder_${reminderId}`;

export const cancelReminderNotification = async (reminderId: number) => {
  await Notifications.cancelScheduledNotificationAsync(getNotificationIdentifier(reminderId));
};

const ensureNotificationPermission = async () => {
  const currentPermission = await Notifications.getPermissionsAsync();
  if (currentPermission.status === 'granted') return;

  const requestedPermission = await Notifications.requestPermissionsAsync();
  if (requestedPermission.status !== 'granted') {
    throw new Error('NOTIFICATION_PERMISSION_DENIED');
  }
};

const ensureAndroidChannel = async () => {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: 'Đến giờ ăn rồi! Mau ăn thôi bạn ơi!',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'default',
  });
};

const getReminderTrigger = (reminder: Reminder): Notifications.DailyTriggerInput => {
  const [hourString = '', minuteString = ''] = reminder.reminderTime.split(':');
  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    throw new Error('INVALID_REMINDER_TIME');
  }

  return {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour,
    minute,
    ...(Platform.OS === 'android' ? { channelId: REMINDER_CHANNEL_ID } : {}),
  };
};

const scheduleReminderNotification = async (reminder: Reminder) => {
  const identifier = getNotificationIdentifier(reminder.reminderId);
  const meal = getMealOption(reminder.mealTime);
  const trigger = getReminderTrigger(reminder);

  await Notifications.cancelScheduledNotificationAsync(identifier);
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      title: 'Đến giờ ăn rồi! Mau ăn thôi bạn ơi!',
      body: `Đã đến giờ ${meal.label.toLowerCase()} lúc ${reminder.reminderTime}.`,
      sound: 'default',
      data: { reminderId: reminder.reminderId, mealTime: reminder.mealTime },
    },
    trigger,
  });

  if (__DEV__) {
    const nextTriggerDate = await Notifications.getNextTriggerDateAsync(trigger);
    console.log(
      `[Reminder] ${identifier} đã được lên lịch lúc`,
      nextTriggerDate ? new Date(nextTriggerDate).toLocaleString() : 'không xác định'
    );
  }
};

export const syncReminderNotifications = async (reminders: Reminder[]) => {
  const permission = await Notifications.getPermissionsAsync();
  if (permission.status !== 'granted') return;

  await ensureAndroidChannel();
  await Promise.all(
    reminders.map((reminder) =>
      reminder.enabled
        ? scheduleReminderNotification(reminder)
        : cancelReminderNotification(reminder.reminderId)
    )
  );
};

export const handleToggleReminder = async (reminder: Reminder, nextEnabled: boolean) => {
  if (!nextEnabled) {
    await setEnableReminderService(reminder.reminderId, false);
    await cancelReminderNotification(reminder.reminderId);
    return;
  }

  await ensureNotificationPermission();
  await ensureAndroidChannel();

  await setEnableReminderService(reminder.reminderId, true);

  try {
    await scheduleReminderNotification(reminder);
  } catch (error) {
    await setEnableReminderService(reminder.reminderId, false).catch(() => undefined);
    throw error;
  }
};
