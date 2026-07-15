export type MealTime = "BREAKFAST" | "LUNCH" | "DINNER" | "SNACK";

export type AddFoodToMealRequest = {
  userId?: number;
  guestId?: number;
  foodId?: number;
  scanId?: number;
  foodName?: string;
  calories?: number;
  fat?: number;
  carbs?: number;
  protein?: number;
  quantity?: number;
  mealTime: MealTime;
};

export type AddFoodToMealResponse = {
  message?: string;
  foodName?: string;
  quantity?: number;
  addedCalories?: number;
  totalCaloriesToday?: number;
  statusColor?: string;
  isDuplicate?: boolean;
  duplicateMessage?: string;
};
