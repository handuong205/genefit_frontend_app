import { COLORS } from '@/theme/colors.theme';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import NutriCard from './card/NutriCard';

type Props = {
  protein: number;
  carbs: number;
  fat: number;
  onAddWater?: () => void;
  onAddMealDaily?: () => void;
};

const NutritionSummary = ({ protein, carbs, fat, onAddMealDaily }: Props) => {
  return (
    <View className="mt-6">
      <View className="mb-4">
        <Text className="font-plusJakartaBold text-2xl text-text">Dinh dưỡng</Text>
        <Text className="mt-1 font-beVietnamPro text-sm leading-5 text-textSecondary">
          Theo dõi macro chính và cập nhật món ăn trong ngày.
        </Text>
      </View>

      <View className="rounded-[30px] bg-[#D8E5C1] p-1.5">
        <View className="gap-3 rounded-[25px] bg-[#F7FAEF] p-3">
          <NutriCard
            icon="barbell-outline"
            label="Protein"
            value={`${protein}g`}
            color="#3F5F17"
            bg="#E3EFCB"
            featured
          />

          <View className="flex-row gap-3">
            <NutriCard
              icon="nutrition-outline"
              label="Carbohydrate"
              value={`${carbs}g`}
              color="#9A7200"
              bg="#FFF3C7"
            />

            <NutriCard
              icon="water-outline"
              label="Chất béo"
              value={`${fat}g`}
              color="#B94A2B"
              bg="#FFE0D2"
            />
          </View>
        </View>
      </View>

      <View className="mt-4 flex-row items-center justify-between rounded-[28px] bg-white p-4">
        <View className="min-w-0 flex-1 flex-row items-center">
          <View className="h-12 w-12 items-center justify-center rounded-[18px] bg-[#E3EFCB]">
            <Ionicons name="restaurant-outline" size={22} color={COLORS.primary} />
          </View>

          <View className="ml-3 min-w-0 flex-1">
            <Text className="font-plusJakartaBold text-base text-text">Bạn vừa ăn gì?</Text>
            <Text className="mt-1 font-beVietnamPro text-xs leading-5 text-textSecondary">
              Thêm món ăn để cập nhật năng lượng hôm nay.
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Thêm món ăn hôm nay"
          onPress={onAddMealDaily}
          className="ml-3 h-12 w-12 items-center justify-center rounded-[18px] bg-primary"
          style={({ pressed }) => ({
            opacity: pressed ? 0.88 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
            shadowColor: '#456805',
            shadowOffset: {
              width: 0,
              height: 8,
            },
            shadowOpacity: 0.22,
            shadowRadius: 14,
            elevation: 5,
          })}>
          <Ionicons name="add" size={28} color="white" />
        </Pressable>
      </View>
    </View>
  );
};

export default NutritionSummary;
