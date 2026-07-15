import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type {
  CurrentSubscription,
  CurrentSubscriptionSummary,
} from '@/screen/subscription/models/subscription.model';
import {
  cancelCurrentSubscriptionService,
  getCurrentSubscriptionDetailService,
  getCurrentSubscriptionSummaryService,
} from '@/screen/subscription/services/currentSubscription.service';
import { subscribePlanService } from '@/screen/subscription/services/subscribePlan.service';
import { COLORS } from '@/theme/colors.theme';

interface CurrentSubscriptionCardProps {
  onBrowsePlans: () => void;
}

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(date));

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error && 'message' in error) return String(error.message);
  return 'Chưa thể cập nhật gói. Vui lòng thử lại.';
};

const BenefitRow = ({ label, enabled }: { label: string; enabled: boolean }) => (
  <View className="flex-row items-center py-2.5">
    <MaterialCommunityIcons
      name={enabled ? 'check-circle-outline' : 'minus-circle-outline'}
      size={19}
      color={enabled ? COLORS.primary : '#A7AE9C'}
    />
    <Text className={`ml-3 font-beVietnamPro text-sm ${enabled ? 'text-text' : 'text-textSecondary'}`}>{label}</Text>
  </View>
);

export const CurrentSubscriptionCard = ({ onBrowsePlans }: CurrentSubscriptionCardProps) => {
  const [summary, setSummary] = useState<CurrentSubscriptionSummary>();
  const [detail, setDetail] = useState<CurrentSubscription>();
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [visible, setVisible] = useState(false);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await getCurrentSubscriptionSummaryService());
    } catch {
      setSummary(undefined);
    } finally {
      setLoadingSummary(false);
    }
  }, []);

  useEffect(() => { void loadSummary(); }, [loadSummary]);

  const openDetail = async () => {
    setVisible(true);
    setDetail(undefined);
    setLoadingDetail(true);
    try {
      if (!summary) throw new Error('Không tìm thấy gói hiện tại.');
      setDetail(await getCurrentSubscriptionDetailService(summary));
    } catch (error) {
      setVisible(false);
      Alert.alert('Chưa thể xem gói', getErrorMessage(error));
    } finally {
      setLoadingDetail(false);
    }
  };

  const refreshAfterRenewal = async (message: string) => {
    const next = await getCurrentSubscriptionSummaryService();
    setSummary(next);
    setDetail(await getCurrentSubscriptionDetailService(next));
    Alert.alert('Thành công', message);
  };

  const handleSubscriptionAction = async () => {
    if (!detail) return;
    setMutating(true);
    try {
      if (detail.status === 'CANCELLED') {
        await subscribePlanService(detail.planId);
        await refreshAfterRenewal(`Gói ${detail.planName} đã được gia hạn.`);
      } else {
        await cancelCurrentSubscriptionService();
        const cancelledSummary = { ...summary!, status: 'CANCELLED' as const };
        setSummary(cancelledSummary);
        setDetail({ ...detail, status: 'CANCELLED' });
        Alert.alert('Thành công', 'Gói sẽ không tự động gia hạn.');
      }
    } catch (error) {
      Alert.alert('Không thể cập nhật', getErrorMessage(error));
    } finally {
      setMutating(false);
    }
  };

  if (loadingSummary) {
    return <View className="mt-5 rounded-[27px] bg-white p-4"><View className="h-4 w-24 rounded-full bg-[#E8ECDF]" /><View className="mt-3 h-6 w-40 rounded-full bg-[#E8ECDF]" /></View>;
  }

  if (!summary) {
    return (
      <Pressable onPress={onBrowsePlans} className="mt-5 flex-row items-center rounded-[27px] bg-white p-4">
        <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EAF0DE]"><MaterialCommunityIcons name="crown-outline" size={21} color={COLORS.primary} /></View>
        <Text className="ml-3 flex-1 font-beVietnamProBold text-text">Khám phá gói thành viên</Text>
        <MaterialCommunityIcons name="chevron-right" size={21} color={COLORS.textSecondary} />
      </Pressable>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Xem gói hiện tại ${summary.planName}`}
        onPress={openDetail}
        className="mt-5 rounded-[30px] bg-[#DCE5C9] p-[4px]"
        style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.985 : 1 }] })}>
        <View className="flex-row items-center rounded-[26px] bg-white px-4 py-4">
          <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EAF0DE]"><MaterialCommunityIcons name="crown-outline" size={21} color={COLORS.primary} /></View>
          <View className="ml-3 flex-1">
            <Text className="font-beVietnamProMedium text-[10px] uppercase tracking-[1.3px] text-textSecondary">Gói hiện tại</Text>
            <Text className="mt-1 font-plusJakartaBold text-base text-text">{summary.planName}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.primary} />
        </View>
      </Pressable>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => !mutating && setVisible(false)}>
        <View className="flex-1 justify-end bg-[#283021]/45">
          <Pressable className="flex-1" onPress={() => !mutating && setVisible(false)} />
          <SafeAreaView edges={['bottom']} className="max-h-[86%] rounded-t-[38px] bg-[#F4F6EC]">
            <View className="items-center pb-2 pt-3"><View className="h-1.5 w-14 rounded-full bg-[#CBD2BD]" /></View>
            {loadingDetail ? (
              <View className="h-72 items-center justify-center"><ActivityIndicator color={COLORS.primary} /><Text className="mt-3 font-beVietnamPro text-sm text-textSecondary">Đang tải chi tiết gói...</Text></View>
            ) : detail ? (
              <>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}>
                  <View className="flex-row items-start justify-between pt-3">
                    <View className="flex-1 pr-4"><Text className="font-beVietnamProBold text-xs uppercase tracking-[1.5px] text-primary">{detail.planType}</Text><Text className="mt-2 font-plusJakartaBold text-[28px] text-text">{detail.planName}</Text></View>
                    <Pressable onPress={() => setVisible(false)} className="h-11 w-11 items-center justify-center rounded-full bg-white"><MaterialCommunityIcons name="close" size={21} color={COLORS.text} /></Pressable>
                  </View>
                  <Text className="mt-3 font-beVietnamPro text-sm leading-6 text-textSecondary">{detail.description}</Text>

                  <View className="mt-6 flex-row gap-3">
                    <View className="flex-1 rounded-[24px] bg-white p-4"><Text className="font-beVietnamPro text-xs text-textSecondary">Bắt đầu</Text><Text className="mt-2 font-beVietnamProBold text-sm text-text">{formatDate(detail.startDate)}</Text></View>
                    <View className="flex-1 rounded-[24px] bg-white p-4"><Text className="font-beVietnamPro text-xs text-textSecondary">Kết thúc</Text><Text className="mt-2 font-beVietnamProBold text-sm text-text">{formatDate(detail.endDate)}</Text></View>
                  </View>

                  <View className={`mt-4 rounded-[22px] px-4 py-3 ${detail.status === 'CANCELLED' ? 'bg-[#F7E9E3]' : 'bg-[#E5EDD7]'}`}><Text className={`font-beVietnamProBold text-sm ${detail.status === 'CANCELLED' ? 'text-[#A64E43]' : 'text-primary'}`}>{detail.status === 'CANCELLED' ? 'Đã hủy gia hạn' : 'Đang hoạt động'}</Text></View>

                  <Text className="mb-2 mt-6 font-plusJakartaBold text-lg text-text">Quyền lợi trong gói</Text>
                  <View className="rounded-[28px] bg-white px-4 py-2">
                    <BenefitRow label={`${detail.aiScanLimitPerMonth} lần AI scan mỗi tháng`} enabled={detail.aiScanLimitPerMonth > 0} />
                    <BenefitRow label={`${detail.mealSuggestionLimitPerMonth} gợi ý bữa ăn mỗi tháng`} enabled={detail.mealSuggestionLimitPerMonth > 0} />
                    <BenefitRow label={`${detail.reminderLimit} nhắc nhở`} enabled={detail.reminderLimit > 0} />
                    <BenefitRow label="Kế hoạch bữa ăn" enabled={detail.mealPlanEnabled} />
                    <BenefitRow label="Theo dõi macro" enabled={detail.macroTrackingEnabled} />
                    <BenefitRow label="Báo cáo hàng tuần" enabled={detail.weeklyReportEnabled} />
                  </View>
                </ScrollView>

                <View className="px-5 pb-2 pt-3">
                  <Pressable
                    disabled={mutating}
                    onPress={handleSubscriptionAction}
                    className={`flex-row items-center justify-between rounded-full py-2 pl-6 pr-2 ${detail.status === 'CANCELLED' ? 'bg-primary' : 'bg-[#A85D50]'}`}
                    style={({ pressed }) => ({ transform: [{ scale: pressed && !mutating ? 0.98 : 1 }] })}>
                    <Text className="font-plusJakartaBold text-base text-white">{detail.status === 'CANCELLED' ? 'Gia hạn' : 'Hủy gia hạn'}</Text>
                    <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">{mutating ? <ActivityIndicator color="#FFF" /> : <MaterialCommunityIcons name={detail.status === 'CANCELLED' ? 'refresh' : 'close'} size={20} color="#FFF" />}</View>
                  </Pressable>
                </View>
              </>
            ) : null}
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
};
