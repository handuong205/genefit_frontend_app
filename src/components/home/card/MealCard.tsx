import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, Text, View } from 'react-native';

import type { Meal } from '@/screen/home/models/getDailyFoodTracking.model';
import type { MealTime } from '@/screen/plan/models/getCaloByDate.model';
import { COLORS } from '@/theme/colors.theme';

interface MealCardProps {
  meal: Meal;
  onAddMeal?: (mealTime: MealTime) => void;
}

const mealMeta: Record<MealTime, { label: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }> = {
  BREAKFAST: { label: 'Bữa sáng', icon: 'weather-sunset-up' },
  LUNCH: { label: 'Bữa trưa', icon: 'white-balance-sunny' },
  DINNER: { label: 'Bữa tối', icon: 'weather-night' },
  SNACK: { label: 'Bữa phụ', icon: 'food-apple-outline' },
};

const sourceLabels: Record<string, string> = {
  MANUAL: 'Nhập tay',
  SCAN: 'AI scan',
  AI_SUGGESTION: 'AI gợi ý',
};

const formatNumber = (value?: number, maximumFractionDigits = 1) =>
  new Intl.NumberFormat('vi-VN', { maximumFractionDigits }).format(value ?? 0);

const Macro = ({ label, value, tone }: { label: string; value?: number; tone: string }) => (
  <View className="flex-row items-center">
    <View className="h-2 w-2 rounded-full" style={{ backgroundColor: tone }} />
    <Text className="ml-1.5 font-beVietnamPro text-xs text-textSecondary">
      {label} <Text className="font-beVietnamProBold text-text">{formatNumber(value)}g</Text>
    </Text>
  </View>
);

const MealCard = ({ meal, onAddMeal }: MealCardProps) => {
  const meta = mealMeta[meal.mealTime];
  const sourceLabel = meal.source ? (sourceLabels[meal.source] ?? meal.source) : undefined;

  return (
    <View
      className="rounded-[30px] bg-[#DDE6CB] p-[4px]"
      style={{
        shadowColor: '#718A50',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.08,
        shadowRadius: 22,
        elevation: 3,
      }}>
      <View className="rounded-[26px] bg-[#FAFBF6] p-4">
        <View className="flex-row items-start">
          <View className="h-12 w-12 items-center justify-center rounded-[18px] bg-[#E8F0D9]">
            <MaterialCommunityIcons name={meta.icon} size={23} color={COLORS.primary} />
          </View>

          <View className="ml-3 min-w-0 flex-1">
            <View className="flex-row flex-wrap items-center gap-2">
              <View className="rounded-full bg-[#E8F0D9] px-2.5 py-1">
                <Text className="font-beVietnamProMedium text-[10px] uppercase tracking-[1px] text-primary">
                  {meta.label}
                </Text>
              </View>
              {sourceLabel ? (
                <Text className="font-beVietnamPro text-[11px] text-textSecondary">
                  {sourceLabel}
                </Text>
              ) : null}
            </View>

            <Text className="mt-2 font-plusJakartaBold text-[17px] leading-6 text-text" numberOfLines={2}>
              {meal.foodName?.trim() || 'Món ăn chưa đặt tên'}
            </Text>
            <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">
              Khẩu phần {formatNumber(meal.quantity)}
            </Text>
          </View>

          <View className="ml-3 items-end">
            <Text className="font-plusJakartaBold text-[22px] text-text">
              {formatNumber(meal.calories, 0)}
            </Text>
            <Text className="font-beVietnamProMedium text-[11px] text-textSecondary">kcal</Text>
          </View>
        </View>

        <View className="my-4 h-[1px] bg-[#E6EBDD]" />

        <View className="flex-row items-center justify-between">
          <View className="flex-row flex-wrap gap-x-3 gap-y-2">
            <Macro label="P" value={meal.protein} tone="#7A9E51" />
            <Macro label="C" value={meal.carbs} tone="#D5A84B" />
            <Macro label="F" value={meal.fat} tone="#D77B68" />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Thêm món vào ${meta.label}`}
            onPress={() => onAddMeal?.(meal.mealTime)}
            className="ml-3 h-10 w-10 items-center justify-center rounded-[16px] bg-primary"
            style={({ pressed }) => ({
              transform: [{ scale: pressed ? 0.94 : 1 }],
              opacity: pressed ? 0.88 : 1,
            })}>
            <MaterialCommunityIcons name="plus" size={21} color="#FFF" />
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default MealCard;
