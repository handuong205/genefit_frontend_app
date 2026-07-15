import { axiosClient } from '@/api/axios';
import type {
  CurrentSubscription,
  CurrentSubscriptionSummary,
  SubscriptionPlan,
} from '../models/subscription.model';

interface ApiDataResponse<T> {
  data: T;
}

export const getCurrentSubscriptionSummaryService = async (): Promise<CurrentSubscriptionSummary> => {
  const historyResponse = await axiosClient.get<ApiDataResponse<CurrentSubscriptionSummary[]>>(
    '/api/users/my-history'
  );
  const latest = historyResponse.data.data?.[0];
  if (!latest) throw new Error('Bạn chưa có gói đăng ký.');
  return latest;
};

export const getCurrentSubscriptionDetailService = async (
  summary: CurrentSubscriptionSummary
): Promise<CurrentSubscription> => {
  if (summary.status === 'ACTIVE') {
    const response = await axiosClient.get<CurrentSubscription>('/api/users/my-plan');
    return response.data;
  }

  const response = await axiosClient.get<ApiDataResponse<SubscriptionPlan>>(
    `/api/subscription-plans/${summary.planId}`
  );
  const plan = response.data.data;

  return {
    ...summary,
    description: plan.description,
    active: plan.active,
    aiScanLimitPerMonth: plan.aiScanLimitPerMonth,
    mealSuggestionLimitPerMonth: plan.mealSuggestionLimitPerMonth,
    reminderLimit: plan.reminderLimit,
    familySharingEnabled: plan.familySharingEnabled,
    coachFeaturesEnabled: plan.coachFeaturesEnabled,
    mealPlanEnabled: plan.mealPlanEnabled,
    weeklyReportEnabled: plan.weeklyReportEnabled,
    monthlyReportEnabled: plan.monthlyReportEnabled,
    exportReportEnabled: plan.exportReportEnabled,
    macroTrackingEnabled: plan.macroTrackingEnabled,
    calorieDeficitTrackingEnabled: plan.calorieDeficitTrackingEnabled,
    calorieSurplusTrackingEnabled: plan.calorieSurplusTrackingEnabled,
    bloodSugarControlEnabled: plan.bloodSugarControlEnabled,
  };
};

export const cancelCurrentSubscriptionService = async () => {
  const response = await axiosClient.patch('/api/users/cancel-my-subscription');
  return response.data;
};
