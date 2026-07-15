import { FoodSummary, MealTime } from '@/screen/plan/models/getCaloByDate.model';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';



type MealGroup = {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  meals: FoodSummary[];
};

type MealDetailsProps = {
  foods: FoodSummary[];
};

const MEAL_LABELS: Record<MealTime, string> = {
  BREAKFAST: 'Bữa sáng',
  LUNCH: 'Bữa trưa',
  DINNER: 'Bữa tối',
  SNACK: 'Ăn nhẹ',
};

const MEAL_ICONS: Record<MealTime, keyof typeof MaterialCommunityIcons.glyphMap> = {
  BREAKFAST: 'weather-sunny',
  LUNCH: 'silverware-fork-knife',
  DINNER: 'weather-night',
  SNACK: 'food-apple',
};

const groupMeals = (foods: FoodSummary[] = []): MealGroup[] => {
  const grouped = foods.reduce<Record<MealTime, FoodSummary[]>>(
    (acc, food) => {
      const mealTime = food.mealTime;
      if (!acc[mealTime]) {
        acc[mealTime] = [];
      }
      acc[mealTime].push(food);
      return acc;
    },
    {
      BREAKFAST: [],
      LUNCH: [],
      DINNER: [],
      SNACK: [],
    }
  );

  return (Object.keys(MEAL_LABELS) as MealTime[])
    .map((mealTime) => ({
      label: MEAL_LABELS[mealTime],
      icon: MEAL_ICONS[mealTime],
      meals: grouped[mealTime] ?? [],
    }))
    .filter((group) => group.meals.length > 0);
};

const MealDetails = ({ foods }: MealDetailsProps) => {
  const mealGroups = groupMeals(foods);

  return (
    <View className="mt-5 rounded-[32px] border-2 border-[#DDEBC5] bg-[#F3F6E9] p-5">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons name="food-variant" size={24} color="#88B04B" />
          <Text className="ml-2 font-plusJakartaBold text-xl text-primary">Chi tiết bữa ăn</Text>
        </View>
        <Text className="text-sm text-textSecondary">{foods.length} món</Text>
      </View>

      {mealGroups.length > 0 ? (
        <View className="mt-4 gap-3">
          {mealGroups.map((group) => (
            <View key={group.label} className="rounded-[24px] bg-white p-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center">
                  <MaterialCommunityIcons name={group.icon} size={20} color="#456805" />
                  <Text className="ml-2 font-plusJakartaBold text-base text-text">
                    {group.label}
                  </Text>
                </View>
                <Text className="text-xs text-textSecondary">{group.meals.length} món</Text>
              </View>

              <View className="mt-3 gap-2">
                {group.meals.map((meal, index) => (
                  <View
                    key={`${group.label}-${meal.foodName}-${index}`}
                    className="flex-row items-center justify-between rounded-2xl bg-[#F7F9F1] px-3 py-3">
                    <View className="flex-1 pr-3">
                      <Text className="font-plusJakartaBold text-text">{meal.foodName}</Text>
                      <Text className="mt-1 text-xs text-textSecondary">
                        Số lượng: {meal.quantity}
                      </Text>
                    </View>
                    <Text className="font-plusJakartaBold text-primary">
                      {meal.calories.toLocaleString()} kcal
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View className="mt-4 rounded-[24px] bg-white p-4">
          <Text className="text-center text-textSecondary">Chưa có món ăn nào cho ngày này.</Text>
        </View>
      )}
    </View>
  );
};

export default MealDetails;
