import { StatusColor } from "@/screen/home/models/getDailyTracking.model";

export type MealTime =
  | "BREAKFAST"
  | "LUNCH"
  | "DINNER"
  | "SNACK";

export interface FoodSummary {
  foodName: string;
  quantity: number;
  calories: number;
  mealTime: MealTime;
}

export interface DailyNutritionSummary {
  date: string; // YYYY-MM-DD
  totalCalories: number;
  targetCalories: number;
  statusColor: StatusColor;
  foods: FoodSummary[];
}

export type CaloByDateApiResponse =
  | DailyNutritionSummary
  | {
      data?: DailyNutritionSummary | DailyNutritionSummary[];
      date?: string;
      totalCalories?: number;
      targetCalories?: number;
      statusColor?: StatusColor;
      foods?: FoodSummary[];
    }
  | DailyNutritionSummary[];
