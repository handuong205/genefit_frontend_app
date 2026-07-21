export type PlanType = 'FREE' | 'PREMIUM' | 'FAMILY' | 'COACH';

export interface SubscriptionPlan {
  planId: number;
  planType: PlanType;
  planName: string;
  description: string;
  price: number;
  durationDays: number;
  maxAiScansPerDay: number;
  maxHistoryViewDays: number;
  mealSuggestionLimitPerMonth: number;
  reminderLimit: number;
  maxMembers: number;
  maxClients: number;
  trial: boolean;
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
  active: boolean;
}

export interface PageInfo {
  pageNum: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export interface SubscriptionPlanResponse {
  success: boolean;
  message?: string;
  data: SubscriptionPlan[];
  pagination?: PageInfo;
}

export type SubscriptionStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED';

export interface CurrentSubscription {
  subscriptionId: number;
  planId: number;
  planType: PlanType;
  planName: string;
  description: string;
  active: boolean;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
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

export interface CurrentSubscriptionSummary {
  subscriptionId: number;
  planId: number;
  planType: PlanType;
  planName: string;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string;
}
