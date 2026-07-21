import { axiosClient } from '@/api/axios';
import type {
  CurrentSubscription,
  CurrentSubscriptionSummary,
  SubscriptionPlan,
} from '../models/subscription.model';
import type { SubscribePlanResult } from './subscribePlan.service';

interface ApiDataResponse<T> {
  data: T;
}

export interface CancelSubscriptionResult {
  subscriptionId: number;
  subscriptionStatus: string;
  startDate: string;
  endDate: string;
  cancelledAt: string;
  usedDays: number;
  refundEligible: boolean;
  refundStatus: string;
  refundPercent: number;
  refundAmount: number;
  refundMessage: string;
}

export const getCurrentSubscriptionSummaryService =
  async (): Promise<CurrentSubscriptionSummary> => {
    const historyResponse = await axiosClient.get<ApiDataResponse<CurrentSubscriptionSummary[]>>(
      '/api/subscriptions/history'
    );
    const latest = historyResponse.data.data?.[0];
    if (!latest) throw new Error('Bạn chưa có gói đăng ký.');
    return latest;
  };

export const getCurrentSubscriptionDetailService = async (
  summary: CurrentSubscriptionSummary
): Promise<CurrentSubscription> => {
  if (summary.status === 'ACTIVE') {
    const response =
      await axiosClient.get<ApiDataResponse<CurrentSubscription>>('/api/subscriptions/me');
    return response.data.data;
  }

  const response = await axiosClient.get<ApiDataResponse<SubscriptionPlan>>(
    `/api/subscriptions/plans/${summary.planId}`
  );
  const plan = response.data.data;

  return {
    ...summary,
    description: plan.description,
    active: plan.active,
    maxAiScansPerDay: plan.maxAiScansPerDay,
    maxHistoryViewDays: plan.maxHistoryViewDays,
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

export const cancelCurrentSubscriptionService = async (): Promise<CancelSubscriptionResult> => {
  const response = await axiosClient.post<ApiDataResponse<CancelSubscriptionResult>>(
    '/api/subscriptions/cancel'
  );
  return response.data.data;
};

export const renewCurrentSubscriptionService = async (): Promise<SubscribePlanResult> => {
  const response = await axiosClient.post<ApiDataResponse<SubscribePlanResult>>(
    '/api/subscriptions/renew'
  );
  return response.data.data;
};
