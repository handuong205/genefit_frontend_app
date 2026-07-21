import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CurrentSubscription } from '@/screen/subscription/models/subscription.model';
import {
  cancelCurrentSubscriptionService,
  renewCurrentSubscriptionService,
} from '@/screen/subscription/services/currentSubscription.service';
import { COLORS } from '@/theme/colors.theme';

interface CurrentSubscriptionCardProps {
  currentSubscription?: CurrentSubscription;
  loading?: boolean;
  onBrowsePlans: () => void;
  onSubscriptionChange?: () => void;
}

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date));

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error && 'message' in error) return String(error.message);
  return 'Chưa thể cập nhật gói. Vui lòng thử lại.';
};

const CANCEL_POLICY =
  'Chính sách hủy gói:\n- Hủy trong ngày 1-5: hoàn 100% giá trị gói.\n- Hủy trong ngày 6-10: hoàn 50% giá trị gói.\n- Sau ngày 10: không đủ điều kiện hoàn tiền.\n\nHoàn tiền được xử lý theo giao dịch thanh toán gốc khi đủ điều kiện.';

const BenefitRow = ({ label, enabled }: { label: string; enabled: boolean }) => (
  <View className="flex-row items-center py-2.5">
    <MaterialCommunityIcons
      name={enabled ? 'check-circle-outline' : 'minus-circle-outline'}
      size={19}
      color={enabled ? COLORS.primary : '#A7AE9C'}
    />
    <Text
      className={`ml-3 font-beVietnamPro text-sm ${enabled ? 'text-text' : 'text-textSecondary'}`}>
      {label}
    </Text>
  </View>
);

export const CurrentSubscriptionCard = ({
  currentSubscription,
  loading,
  onBrowsePlans,
  onSubscriptionChange,
}: CurrentSubscriptionCardProps) => {
  const [visible, setVisible] = useState(false);
  const [mutating, setMutating] = useState<'cancel' | 'renew' | null>(null);

  const cancelSubscription = async () => {
    if (!currentSubscription) return;

    try {
      setMutating('cancel');
      const result = await cancelCurrentSubscriptionService();
      setVisible(false);
      onSubscriptionChange?.();
      Alert.alert('Hủy gói thành công', result.refundMessage || 'Gói hiện tại đã được hủy.');
    } catch (error) {
      Alert.alert('Không thể hủy gói', getErrorMessage(error));
    } finally {
      setMutating(null);
    }
  };

  const handleCancel = () => {
    if (!currentSubscription) return;

    Alert.alert('Xác nhận hủy gói', CANCEL_POLICY, [
      { text: 'Giữ gói', style: 'cancel' },
      {
        text: 'Hủy gói',
        style: 'destructive',
        onPress: () => {
          void cancelSubscription();
        },
      },
    ]);
  };

  const handleRenew = async () => {
    if (!currentSubscription) return;

    try {
      setMutating('renew');
      const result = await renewCurrentSubscriptionService();

      if (result.requiresPayment && result.paymentUrl) {
        await Linking.openURL(result.paymentUrl);
        Alert.alert('Hoàn tất thanh toán', 'Vui lòng hoàn tất thanh toán để gia hạn gói.');
        return;
      }

      setVisible(false);
      onSubscriptionChange?.();
      Alert.alert('Gia hạn thành công', 'Gói của bạn đã được gia hạn.');
    } catch (error) {
      Alert.alert('Không thể gia hạn gói', getErrorMessage(error));
    } finally {
      setMutating(null);
    }
  };

  if (loading) {
    return (
      <View className="mt-5 rounded-[27px] bg-white p-4">
        <View className="h-4 w-24 rounded-full bg-[#E8ECDF]" />
        <View className="mt-3 h-6 w-40 rounded-full bg-[#E8ECDF]" />
      </View>
    );
  }

  if (!currentSubscription) {
    return (
      <Pressable
        onPress={onBrowsePlans}
        className="mt-5 flex-row items-center rounded-[27px] bg-white p-4">
        <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EAF0DE]">
          <MaterialCommunityIcons name="crown-outline" size={21} color={COLORS.primary} />
        </View>
        <Text className="ml-3 flex-1 font-beVietnamProBold text-text">Khám phá gói thành viên</Text>
        <MaterialCommunityIcons name="chevron-right" size={21} color={COLORS.textSecondary} />
      </Pressable>
    );
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Xem gói hiện tại ${currentSubscription.planName}`}
        onPress={() => setVisible(true)}
        className="mt-5 rounded-[30px] bg-[#DCE5C9] p-[4px]"
        style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.985 : 1 }] })}>
        <View className="flex-row items-center rounded-[26px] bg-white px-4 py-4">
          <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EAF0DE]">
            <MaterialCommunityIcons name="crown-outline" size={21} color={COLORS.primary} />
          </View>
          <View className="ml-3 flex-1">
            <Text className="font-beVietnamProMedium text-[10px] uppercase tracking-[1.3px] text-textSecondary">
              Gói hiện tại
            </Text>
            <Text className="mt-1 font-plusJakartaBold text-base text-text">
              {currentSubscription.planName}
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={COLORS.primary} />
        </View>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}>
        <View className="flex-1 justify-end bg-[#283021]/45">
          <Pressable className="flex-1" onPress={() => !mutating && setVisible(false)} />
          <SafeAreaView edges={['bottom']} className="max-h-[86%] rounded-t-[38px] bg-[#F4F6EC]">
            <View className="items-center pb-2 pt-3">
              <View className="h-1.5 w-14 rounded-full bg-[#CBD2BD]" />
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 12 }}>
              <View className="flex-row items-start justify-between pt-3">
                <View className="flex-1 pr-4">
                  <Text className="font-beVietnamProBold text-xs uppercase tracking-[1.5px] text-primary">
                    {currentSubscription.planType}
                  </Text>
                  <Text className="mt-2 font-plusJakartaBold text-[28px] text-text">
                    {currentSubscription.planName}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setVisible(false)}
                  disabled={Boolean(mutating)}
                  className="h-11 w-11 items-center justify-center rounded-full bg-white">
                  <MaterialCommunityIcons name="close" size={21} color={COLORS.text} />
                </Pressable>
              </View>
              <Text className="mt-3 font-beVietnamPro text-sm leading-6 text-textSecondary">
                {currentSubscription.description}
              </Text>

              <View className="mt-6 flex-row gap-3">
                <View className="flex-1 rounded-[24px] bg-white p-4">
                  <Text className="font-beVietnamPro text-xs text-textSecondary">Bắt đầu</Text>
                  <Text className="mt-2 font-beVietnamProBold text-sm text-text">
                    {formatDate(currentSubscription.startDate)}
                  </Text>
                </View>
                <View className="flex-1 rounded-[24px] bg-white p-4">
                  <Text className="font-beVietnamPro text-xs text-textSecondary">Kết thúc</Text>
                  <Text className="mt-2 font-beVietnamProBold text-sm text-text">
                    {formatDate(currentSubscription.endDate)}
                  </Text>
                </View>
              </View>

              <View className="mt-4 rounded-[22px] bg-[#E5EDD7] px-4 py-3">
                <Text className="font-beVietnamProBold text-sm text-primary">Đang hoạt động</Text>
              </View>

              <View className="mt-4 rounded-[22px] bg-[#FFF7E8] px-4 py-3">
                <Text className="font-beVietnamProBold text-sm text-[#9A6A24]">
                  Chính sách hủy gói
                </Text>
                <Text className="mt-1 font-beVietnamPro text-xs leading-5 text-[#8A6B3C]">
                  1-5 ngày hoàn 100%, 6-10 ngày hoàn 50%, sau 10 ngày không hoàn tiền.
                </Text>
              </View>

              <Text className="mb-2 mt-6 font-plusJakartaBold text-lg text-text">
                Quyền lợi trong gói
              </Text>
              <View className="rounded-[28px] bg-white px-4 py-2">
                <BenefitRow
                  label={`${currentSubscription.maxAiScansPerDay} lần AI scan mỗi ngày`}
                  enabled={currentSubscription.maxAiScansPerDay > 0}
                />
                <BenefitRow
                  label={`${currentSubscription.maxHistoryViewDays} ngày xem lịch sử`}
                  enabled={currentSubscription.maxHistoryViewDays > 0}
                />
                <BenefitRow
                  label={`${currentSubscription.mealSuggestionLimitPerMonth} gợi ý bữa ăn mỗi tháng`}
                  enabled={currentSubscription.mealSuggestionLimitPerMonth > 0}
                />
                <BenefitRow
                  label={`${currentSubscription.reminderLimit} nhắc nhở`}
                  enabled={currentSubscription.reminderLimit > 0}
                />
                <BenefitRow label="Kế hoạch bữa ăn" enabled={currentSubscription.mealPlanEnabled} />
                <BenefitRow
                  label="Theo dõi macro"
                  enabled={currentSubscription.macroTrackingEnabled}
                />
                <BenefitRow
                  label="Báo cáo hàng tuần"
                  enabled={currentSubscription.weeklyReportEnabled}
                />
              </View>
            </ScrollView>

            <View className="gap-3 px-5 pb-2 pt-3">
              <Pressable
                disabled={Boolean(mutating)}
                onPress={handleRenew}
                className="flex-row items-center justify-between rounded-full bg-primary py-2 pl-6 pr-2"
                style={({ pressed }) => ({
                  transform: [{ scale: pressed && !mutating ? 0.98 : 1 }],
                })}>
                <Text className="font-plusJakartaBold text-base text-white">Gia hạn gói</Text>
                <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">
                  {mutating === 'renew' ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <MaterialCommunityIcons
                      name="calendar-refresh-outline"
                      size={20}
                      color="#FFF"
                    />
                  )}
                </View>
              </Pressable>
              <Pressable
                disabled={Boolean(mutating)}
                onPress={handleCancel}
                className="flex-row items-center justify-between rounded-full bg-[#A85D50] py-2 pl-6 pr-2"
                style={({ pressed }) => ({
                  transform: [{ scale: pressed && !mutating ? 0.98 : 1 }],
                })}>
                <Text className="font-plusJakartaBold text-base text-white">Hủy gói</Text>
                <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">
                  {mutating === 'cancel' ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <MaterialCommunityIcons name="close" size={20} color="#FFF" />
                  )}
                </View>
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
};
