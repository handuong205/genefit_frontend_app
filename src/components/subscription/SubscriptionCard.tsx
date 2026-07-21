import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, Text, View } from 'react-native';

import type { SubscriptionPlan } from '@/screen/subscription/models/subscription.model';

interface SubscriptionCardProps {
  plan: SubscriptionPlan;
  onPress: (plan: SubscriptionPlan) => void;
  index: number;
}

const planTone = {
  FREE: { shell: '#DDE5D0', surface: '#F9FAF5', accent: '#6F8952', icon: 'leaf' },
  PREMIUM: {
    shell: '#CBD9B7',
    surface: '#F7FAF1',
    accent: '#526E31',
    icon: 'star-four-points-outline',
  },
  FAMILY: {
    shell: '#E6DCC2',
    surface: '#FCFAF3',
    accent: '#947638',
    icon: 'account-group-outline',
  },
  COACH: { shell: '#D9D4C8', surface: '#FAF9F6', accent: '#605B4F', icon: 'whistle-outline' },
} as const;

const formatPrice = (price: number) =>
  price === 0 ? 'Miễn phí' : `${new Intl.NumberFormat('vi-VN').format(price)} đ`;

const LimitPill = ({
  icon,
  value,
  label,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  value: number;
  label: string;
}) => (
  <View className="flex-row items-center rounded-full bg-white/75 px-3 py-2">
    <MaterialCommunityIcons name={icon} size={15} color="#6B7260" />
    <Text className="ml-1.5 font-beVietnamPro text-[11px] text-textSecondary">
      <Text className="font-beVietnamProBold text-text">{value}</Text> {label}
    </Text>
  </View>
);

export const SubscriptionCard = ({ plan, onPress, index }: SubscriptionCardProps) => {
  const tone = planTone[plan.planType] ?? planTone.PREMIUM;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Xem chi tiết gói ${plan.planName}`}
      onPress={() => onPress(plan)}
      className="rounded-[35px] p-[5px]"
      style={({ pressed }) => ({
        backgroundColor: tone.shell,
        shadowColor: tone.accent,
        shadowOffset: { width: 0, height: 18 },
        shadowOpacity: 0.1,
        shadowRadius: 26,
        elevation: 4,
        opacity: pressed ? 0.94 : 1,
        transform: [{ scale: pressed ? 0.985 : 1 }, { translateY: index % 2 ? 3 : 0 }],
      })}>
      <View className="rounded-[30px] p-5" style={{ backgroundColor: tone.surface }}>
        <View className="flex-row items-start justify-between">
          <View
            className="h-12 w-12 items-center justify-center rounded-[18px]"
            style={{ backgroundColor: tone.shell }}>
            <MaterialCommunityIcons name={tone.icon} size={23} color={tone.accent} />
          </View>
          <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: tone.shell }}>
            <Text
              className="font-beVietnamProBold text-[10px] uppercase tracking-[1.5px]"
              style={{ color: tone.accent }}>
              {plan.planType}
            </Text>
          </View>
        </View>

        <Text className="mt-5 font-plusJakartaBold text-[24px] text-text">{plan.planName}</Text>
        <Text
          className="mt-2 font-beVietnamPro text-sm leading-5 text-textSecondary"
          numberOfLines={2}>
          {plan.description}
        </Text>

        <View className="mt-6 flex-row items-end justify-between">
          <View>
            <Text className="font-plusJakartaBold text-[27px]" style={{ color: tone.accent }}>
              {formatPrice(plan.price)}
            </Text>
            <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">
              {plan.durationDays} ngày sử dụng
            </Text>
          </View>
          <View
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: tone.accent }}>
            <MaterialCommunityIcons name="arrow-top-right" size={20} color="#FFF" />
          </View>
        </View>

        <View className="my-5 h-[1px]" style={{ backgroundColor: tone.shell }} />
        <View className="flex-row flex-wrap gap-2">
          <LimitPill icon="line-scan" value={plan.maxAiScansPerDay} label="AI scan/ngày" />
          <LimitPill
            icon="silverware-fork-knife"
            value={plan.mealSuggestionLimitPerMonth}
            label="gợi ý/tháng"
          />
          <LimitPill icon="bell-outline" value={plan.reminderLimit} label="nhắc nhở" />
          <LimitPill icon="account-multiple-outline" value={plan.maxMembers} label="thành viên" />
          <LimitPill icon="account-tie-outline" value={plan.maxClients} label="khách hàng" />
        </View>
      </View>
    </Pressable>
  );
};
