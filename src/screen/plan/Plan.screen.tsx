import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


import { DailyNutritionSummary } from './models/getCaloByDate.model';
import { getCaloByDateService } from './services/getCaloByDate.service';
import WeekCalendar from '../../components/plan/WeekCalendar';
import NutritionSummary from '@/components/plan/NutritionSummary';
import MealDetails from '@/components/plan/MealDetails';


const normalizeResponse = (payload: unknown): DailyNutritionSummary | null => {
  if (!payload) return null;

  const unwrap = (value: unknown): unknown => {
    if (Array.isArray(value)) return value[0] ?? null;
    if (value && typeof value === 'object' && 'data' in (value as Record<string, unknown>)) {
      return unwrap((value as { data?: unknown }).data);
    }
    return value;
  };

  const normalized = unwrap(payload);

  if (
    normalized &&
    typeof normalized === 'object' &&
    'date' in normalized &&
    'totalCalories' in normalized &&
    'targetCalories' in normalized &&
    'statusColor' in normalized
  ) {
    const typed = normalized as Partial<DailyNutritionSummary>;
    return {
      date: typed.date ?? '',
      totalCalories: typed.totalCalories ?? 0,
      targetCalories: typed.targetCalories ?? 0,
      statusColor: (typed.statusColor ?? 'GREEN') as DailyNutritionSummary['statusColor'],
      foods: typed.foods ?? [],
    };
  }

  return null;
};

const PlanScreen = () => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`;
  });
  const [summary, setSummary] = useState<DailyNutritionSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    const fetchPlan = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await getCaloByDateService(selectedDate);
        if (!isActive) return;

        setSummary(normalizeResponse(response));
      } catch (fetchError) {
        if (!isActive) return;

        setSummary(null);
        setError('Không thể tải dữ liệu cho ngày đã chọn.');
        console.error('Error loading plan screen:', fetchError);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchPlan();

    return () => {
      isActive = false;
    };
  }, [selectedDate]);

  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ flexGrow: 1 }}>
      <SafeAreaView className="flex-1 px-4" style={{ paddingTop: 16 }}>
        <View className="mb-4 rounded-[32px] bg-surface px-5 py-5">
          <Text className="font-plusJakartaBold text-3xl text-primary">Tiến trình</Text>
          <Text className="mt-1 text-sm text-textSecondary">
            Xem dữ liệu calo theo tuần hoặc theo tháng
          </Text>

          <WeekCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        </View>

        {loading && (
          <View className="mb-4 items-center justify-center rounded-[28px] bg-surface py-10">
            <ActivityIndicator size="large" color="#88B04B" />
            <Text className="mt-3 text-textSecondary">Đang tải dữ liệu...</Text>
          </View>
        )}

        {!loading && error && (
          <View className="mb-4 rounded-[28px] bg-[#FFE7E5] p-4">
            <Text className="font-plusJakartaBold text-base text-[#C2413A]">{error}</Text>
            <Text className="mt-1 text-sm text-[#8C3E37]">
              Hãy thử chọn ngày khác hoặc kiểm tra kết nối mạng.
            </Text>
          </View>
        )}

        {!loading && !error && summary && <NutritionSummary summary={summary} />}

        {!loading && !error && summary && <MealDetails foods={summary.foods} />}

        {!loading && !error && !summary && (
          <View className="rounded-[28px] bg-surface p-5">
            <Text className="text-center font-plusJakartaBold text-lg text-text">
              Không có dữ liệu cho ngày này
            </Text>
            <Text className="mt-2 text-center text-textSecondary">
              Hãy chọn một ngày khác để xem kế hoạch dinh dưỡng.
            </Text>
          </View>
        )}
      </SafeAreaView>
    </ScrollView>
  );
};

export default PlanScreen;
