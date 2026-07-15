import { SubscriptionPlan } from '@/screen/subscription/models/subscription.model';
import { COLORS } from '@/theme/colors.theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DetailRow from './DetailRow';

const PlanDetailModal = ({
  plan,
  visible,
  purchasing,
  onClose,
  onPurchase,
}: {
  plan?: SubscriptionPlan;
  visible: boolean;
  purchasing: boolean;
  onClose: () => void;
  onPurchase: () => void;
}) => {
  const formatPrice = (price: number) =>
    price === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(price)} đ`;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-[#283021]/45">
        <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Đóng chi tiết gói" />
        {plan ? (
          <SafeAreaView edges={['bottom']} className="max-h-[88%] rounded-t-[38px] bg-[#F4F6EC]">
            <View className="items-center pb-2 pt-3">
              <View className="h-1.5 w-14 rounded-full bg-[#CBD2BD]" />
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 18 }}>
              <View className="flex-row items-start justify-between pt-3">
                <View className="min-w-0 flex-1 pr-4">
                  <Text className="font-beVietnamProBold text-xs uppercase tracking-[1.5px] text-primary">
                    {plan.planType}
                  </Text>
                  <Text className="mt-2 font-plusJakartaBold text-[29px] leading-9 text-text">
                    {plan.planName}
                  </Text>
                </View>
                <Pressable
                  onPress={onClose}
                  className="h-11 w-11 items-center justify-center rounded-full bg-white">
                  <MaterialCommunityIcons name="close" size={21} color={COLORS.text} />
                </Pressable>
              </View>

              <Text className="mt-3 font-beVietnamPro text-sm leading-6 text-textSecondary">
                {plan.description}
              </Text>
              <View className="mt-6 rounded-[30px] bg-[#DCE6C9] p-[5px]">
                <View className="rounded-[25px] bg-primary p-5">
                  <Text className="font-beVietnamProMedium text-xs text-white/70">Chi phí gói</Text>
                  <View className="mt-2 flex-row items-end justify-between">
                    <Text className="font-plusJakartaBold text-[30px] text-white">
                      {formatPrice(plan.price)}
                    </Text>
                    <Text className="pb-1 font-beVietnamProMedium text-sm text-white/70">
                      /{plan.durationDays} ngày
                    </Text>
                  </View>
                </View>
              </View>

              <Text className="mb-2 mt-7 font-plusJakartaBold text-lg text-text">
                Quyền lợi & giới hạn
              </Text>
              <View className="rounded-[28px] bg-white px-4 py-1">
                <DetailRow
                  icon="line-scan"
                  label="Quét món bằng AI"
                  value={`${plan.aiScanLimitPerMonth} lần/tháng`}
                />
                <View className="h-[1px] bg-[#E8ECDE]" />
                <DetailRow
                  icon="silverware-fork-knife"
                  label="Gợi ý bữa ăn"
                  value={`${plan.mealSuggestionLimitPerMonth} lần/tháng`}
                />
                <View className="h-[1px] bg-[#E8ECDE]" />
                <DetailRow icon="bell-outline" label="Nhắc nhở" value={`${plan.reminderLimit}`} />
                <View className="h-[1px] bg-[#E8ECDE]" />
                <DetailRow
                  icon="account-multiple-outline"
                  label="Thành viên tối đa"
                  value={`${plan.maxMembers}`}
                />
                <View className="h-[1px] bg-[#E8ECDE]" />
                <DetailRow
                  icon="account-tie-outline"
                  label="Khách hàng tối đa"
                  value={`${plan.maxClients}`}
                />
              </View>
            </ScrollView>

            <View className="px-5 pb-2 pt-3">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Mua gói ${plan.planName}`}
                disabled={purchasing}
                onPress={onPurchase}
                className={`flex-row items-center justify-between rounded-full py-2 pl-6 pr-2 ${purchasing ? 'bg-[#B5C69B]' : 'bg-primary'}`}
                style={({ pressed }) => ({
                  transform: [{ scale: pressed && !purchasing ? 0.98 : 1 }],
                })}>
                <Text className="font-plusJakartaBold text-base text-white">Mua gói này</Text>
                <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">
                  {purchasing ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <MaterialCommunityIcons name="arrow-right" size={20} color="#FFF" />
                  )}
                </View>
              </Pressable>
            </View>
          </SafeAreaView>
        ) : null}
      </View>
    </Modal>
  );
};

export default PlanDetailModal;
