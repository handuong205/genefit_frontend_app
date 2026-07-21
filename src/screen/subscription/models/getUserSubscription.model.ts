import { PlanType } from './subscription.model';

export interface UserSubscription {
  subscriptionId: number;
  planId: number;
  planName: string;
  planType: PlanType;

  description: string;

  startDate: string; // ISO 8601
  endDate: string; // ISO 8601

  status: string;
  active: boolean;

  maxAiScansPerDay: number;
  maxHistoryViewDays: number;
  mealSuggestionLimitPerMonth: number;
  reminderLimit: number;

  familySharingEnabled: boolean;
  coachFeaturesEnabled: boolean;
  mealPlanEnabled: boolean;
  weeklyReportEnabled: boolean;
  monthlyReportEnabled: boolean;
  exportReportEnabled: boolean;
  macroTrackingEnabled: boolean;
  calorieDeficitTrackingEnabled: boolean;
  calorieSurplusTrackingEnabled: boolean;
  bloodSugarControlEnabled: boolean;
}
