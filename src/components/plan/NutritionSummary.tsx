import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import ProgressCircle from '@/components/home/ProgessCircle';
import { HomeStatus, StatusColor } from '@/screen/home/models/getDailyTracking.model';
import { DailyNutritionSummary } from '@/screen/plan/models/getCaloByDate.model';



type NutritionSummaryProps = {
  summary: DailyNutritionSummary;
};

const STATUS_LABELS: Record<StatusColor, string> = {
  BLUE: 'Ổn định',
  GREEN: 'Tốt',
  YELLOW: 'Cần chú ý',
  ORANGE: 'Sắp vượt',
  RED: 'Vượt mục tiêu',
};

const NutritionSummary = ({ summary }: NutritionSummaryProps) => {
  const progressData: HomeStatus = {
    date: summary.date,
    totalCalories: summary.totalCalories,
    targetCalories: summary.targetCalories,
    totalProtein: 0,
    totalCarbs: 0,
    totalFat: 0,
    statusColor: summary.statusColor,
    progressPercent:
      summary.targetCalories > 0
        ? Math.min((summary.totalCalories / summary.targetCalories) * 100, 100)
        : 0,
  };

  const remainingCalories = Math.max(summary.targetCalories - summary.totalCalories, 0);

  return (
    <View className="rounded-[32px] border-2 border-[#DDEBC5] bg-[#F3F6E9] p-5">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <MaterialCommunityIcons name="chart-pie" size={24} color="#88B04B" />
          <Text className="ml-2 font-plusJakartaBold text-xl text-primary">Tổng quan calo</Text>
        </View>
        <Text className="text-sm text-textSecondary">{STATUS_LABELS[summary.statusColor]}</Text>
      </View>

      <ProgressCircle data={progressData} />

      <View className="mt-2 flex-row flex-wrap justify-between gap-3">
        <View className="min-w-[48%] flex-1 rounded-[24px] bg-white p-4">
          <Text className="text-sm text-textSecondary">Tổng calo</Text>
          <Text className="mt-2 font-plusJakartaBold text-2xl text-text">
            {summary.totalCalories.toLocaleString()}
          </Text>
        </View>

        <View className="min-w-[48%] flex-1 rounded-[24px] bg-white p-4">
          <Text className="text-sm text-textSecondary">Mục tiêu</Text>
          <Text className="mt-2 font-plusJakartaBold text-2xl text-text">
            {summary.targetCalories.toLocaleString()}
          </Text>
        </View>

        <View className="min-w-[48%] flex-1 rounded-[24px] bg-white p-4">
          <Text className="text-sm text-textSecondary">Còn lại</Text>
          <Text className="mt-2 font-plusJakartaBold text-2xl text-primary">
            {remainingCalories.toLocaleString()}
          </Text>
        </View>

        <View className="min-w-[48%] flex-1 rounded-[24px] bg-white p-4">
          <Text className="text-sm text-textSecondary">Ngày</Text>
          <Text className="mt-2 font-plusJakartaBold text-2xl text-text">{summary.date}</Text>
        </View>
      </View>
    </View>
  );
};

export default NutritionSummary;
