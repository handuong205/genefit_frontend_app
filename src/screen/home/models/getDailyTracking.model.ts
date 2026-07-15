export type StatusColor =
  | "BLUE"
  | "GREEN"
  | "YELLOW"
  | "ORANGE"
  | "RED";

export interface HomeStatus {
  date: string;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  progressPercent: number;
  statusColor: StatusColor;
  targetCalories: number;
  totalCalories: number;
}
