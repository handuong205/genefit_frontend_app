import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, Text, View } from 'react-native';

import type { Meal } from '@/screen/home/models/getDailyFoodTracking.model';
import type { MealTime } from '@/screen/plan/models/getCaloByDate.model';
import MealCard from './card/MealCard';

interface TodayMealsProps {
  meals: Meal[];
  onAddMeal?: (mealTime: MealTime) => void;
}

const TodayMeals = ({ meals, onAddMeal }: TodayMealsProps) => (
  <View className="mt-8">
    <View className="mb-4 flex-row items-end justify-between">
      <View className="min-w-0 flex-1 pr-4">
        <Text className="font-beVietnamProMedium text-xs uppercase tracking-[1.5px] text-primary">
          Nhật ký dinh dưỡng
        </Text>
        <Text className="mt-2 font-plusJakartaBold text-[24px] text-text">Món ăn hôm nay</Text>
      </View>
      <View className="rounded-full bg-white px-3 py-2">
        <Text className="font-beVietnamProBold text-xs text-primary">{meals.length} món</Text>
      </View>
    </View>

    {meals.length ? (
      <View className="gap-3">
        {meals.map((meal) => (
          <MealCard key={meal.detailId} meal={meal} onAddMeal={onAddMeal} />
        ))}
      </View>
    ) : (
      <View className="rounded-[32px] bg-[#DDE6CB] p-[5px]">
        <View className="items-center rounded-[27px] bg-[#FAFBF6] px-6 py-9">
          <View className="h-14 w-14 items-center justify-center rounded-[20px] bg-[#E8F0D9]">
            <MaterialCommunityIcons name="silverware-fork-knife" size={25} color="#739744" />
          </View>
          <Text className="mt-4 font-plusJakartaBold text-lg text-text">Chưa có món nào hôm nay</Text>
          <Text className="mt-2 text-center font-beVietnamPro text-sm leading-5 text-textSecondary">
            Ghi lại món đầu tiên để theo dõi năng lượng và dinh dưỡng.
          </Text>
          <Pressable
            onPress={() => onAddMeal?.('SNACK')}
            className="mt-5 flex-row items-center rounded-full bg-primary py-2 pl-5 pr-2"
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <Text className="font-beVietnamProBold text-white">Thêm món ăn</Text>
            <View className="ml-4 h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <MaterialCommunityIcons name="plus" size={19} color="#FFF" />
            </View>
          </Pressable>
        </View>
      </View>
    )}
  </View>
);

export default TodayMeals;
