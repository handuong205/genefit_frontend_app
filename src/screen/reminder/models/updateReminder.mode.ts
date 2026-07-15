import { MealTime } from "./getReminderResponse.model"

export type updateReminderBody = {
  mealTime: MealTime,
  reminderTime: string,
  enabled: boolean,
}