export interface FoodItem {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  quantity: number;
  unit: string;
}

export interface ScanResult {
  scanId?: number;
  message: string;
  foods: FoodItem[];

  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;

  confidence: number;
  note: string;
  source: string;
}

export interface RawFoodItem {
  foodName?: string | null;
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
  quantity?: number | null;
  unit?: string | null;
}

export interface RawScanResult {
  scanId?: number | null;
  message?: string | null;
  foods?: RawFoodItem[] | null;
  totalCalories?: number | null;
  totalProtein?: number | null;
  totalCarbs?: number | null;
  totalFat?: number | null;
  confidence?: number | null;
  note?: string | null;
  source?: string | null;
}
