import { MealTime } from "@/screen/plan/models/getCaloByDate.model";
import { StatusColor } from "../models/getDailyTracking.model";

export interface Meal {
  detailId: number;
  foodId?: number;
  scanId?: number;
  foodName?: string;
  quantity?: number;
  calories?: number;
  fat?: number;
  carbs?: number;
  protein?: number;
  mealTime: MealTime;
  source?: string;
}

export interface DailyNutritionResponse {
  date: string; // YYYY-MM-DD
  totalCalories: number;
  targetCalories: number;
  statusColor: StatusColor;
  meals: Meal[];
}
