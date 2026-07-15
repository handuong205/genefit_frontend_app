import { MealTime } from "./getReminderResponse.model"

export type createReminderBody = {
  mealTime: MealTime,
  reminderTime: string,
  enabled: boolean,
}