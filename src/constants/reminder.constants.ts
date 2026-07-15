import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { MealTime, Reminder } from '../screen/reminder/models/getReminderResponse.model';

export const HOURS = Array.from({ length: 24 }, (_, index) =>
  index.toString().padStart(2, '0')
);

export const MINUTES = Array.from({ length: 60 }, (_, index) =>
  index.toString().padStart(2, '0')
);

export const MEAL_OPTIONS: {
  value: MealTime;
  label: string;
  shortLabel: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { value: 'BREAKFAST', label: 'Bữa sáng', shortLabel: 'Sáng', icon: 'weather-sunset-up' },
  { value: 'LUNCH', label: 'Bữa trưa', shortLabel: 'Trưa', icon: 'white-balance-sunny' },
  { value: 'DINNER', label: 'Bữa tối', shortLabel: 'Tối', icon: 'weather-night' },
];

export const getMealOption = (mealTime: MealTime) =>
  MEAL_OPTIONS.find((option) => option.value === mealTime) ?? MEAL_OPTIONS[0];

export const formatReminderTime = (time: string) => {
  const [hour = '00', minute = '00'] = time.split(':');
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
};

export const normalizeReminders = (response: unknown): Reminder[] => {
  if (Array.isArray(response)) return response as Reminder[];
  if (!response || typeof response !== 'object') return [];

  const payload = response as {
    data?: unknown;
    content?: unknown;
    result?: unknown;
  };

  if (Array.isArray(payload.data)) return payload.data as Reminder[];
  if (Array.isArray(payload.content)) return payload.content as Reminder[];
  if (Array.isArray(payload.result)) return payload.result as Reminder[];

  return [];
};
