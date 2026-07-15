import AddFoodModal, { type AddFoodModalHandle } from '@/components/home/AddFoodModal';
import NutritionSummary from '@/components/home/NutritionSummary';
import ProgressCircle from '@/components/home/ProgessCircle';
import TodayMeals from '@/components/home/TodayMeals';
import type { MealTime } from '@/components/home/food/models/postDailtMealBody.model';
import Header from '@/components/layouts/header/Header.main';
import { useAuthStore } from '@/store/useAuthStore';
import { usePendingScanFoodStore } from '@/store/usePendingScanFoodStore';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HomeStatus } from './models/getDailyTracking.model';
import { getDailyTrackingService } from './services/getDailyTracking.service';
import { COLORS } from '@/theme/colors.theme';
import { Meal } from './models/getDailyFoodTracking.model';
import { getFoodDailyTrackingService } from './services/getDailyFoodTracking.service';


const toMealTime = (mealId?: string): MealTime => {
  if (mealId === 'BREAKFAST' || mealId === 'LUNCH' || mealId === 'DINNER' || mealId === 'SNACK') {
    return mealId;
  }

  return 'SNACK';
};

type FadeInViewProps = {
  children: React.ReactNode;
  delay?: number;
};

const FadeInView = ({ children, delay = 0 }: FadeInViewProps) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 520,
      delay,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [delay, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [18, 0],
            }),
          },
        ],
      }}>
      {children}
    </Animated.View>
  );
};

type DailyMetricProps = {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: 'quiet' | 'accent';
  activeColor?: string;
};

const DailyMetric = ({ label, value, icon, tone = 'quiet', activeColor }: DailyMetricProps) => {
  const isAccent = tone === 'accent';
  return (
    <View
      className={`flex-1 rounded-[22px] px-4 py-3 ${isAccent ? 'bg-[#DCEAC3]' : 'bg-white/10'}`}>
      <View className="flex-row items-center">
        <View
          className={`h-7 w-7 items-center justify-center rounded-full ${
            isAccent ? 'bg-[#F7FAEF]' : 'bg-white/10'
          }`}>
          <Ionicons name={icon} size={15} color={'#3F5F17' } />
        </View>

        <Text
          className={`ml-2 flex-1 font-beVietnamProMedium text-[11px]`}
          style={{ color: isAccent ? activeColor : COLORS.textSecondary }}
          >
          
          {label}
        </Text>
      </View>

      <Text
        className={`mt-3 font-plusJakartaBold text-lg ${isAccent ? 'text-[#22301B]' : 'text-white'}`}>
        {value}
      </Text>
    </View>
  );
};

const SummarySkeleton = () => {
  return (
    <View className="items-center py-7">
      <View className="h-[214px] w-[214px] items-center justify-center rounded-full bg-white/10">
        <View className="h-24 w-24 rounded-full bg-white/10" />
        <View className="mt-4 h-3 w-28 rounded-full bg-white/10" />
        <View className="mt-3 h-3 w-20 rounded-full bg-white/10" />
      </View>
    </View>
  );
};

type ErrorBannerProps = {
  message: string;
  onRetry: () => void;
};

const ErrorBanner = ({ message, onRetry }: ErrorBannerProps) => {
  return (
    <View className="mt-4 flex-row items-center rounded-[24px] bg-[#FFF4ED] px-4 py-3">
      <View className="h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE0D2]">
        <Ionicons name="alert-circle-outline" size={22} color="#B94A2B" />
      </View>

      <Text className="ml-3 flex-1 font-beVietnamProMedium text-sm leading-5 text-[#8F351C]">
        {message}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Tải lại dữ liệu hôm nay"
        onPress={onRetry}
        className="ml-3 h-10 w-10 items-center justify-center rounded-2xl bg-[#B94A2B]"
        style={({ pressed }) => ({
          transform: [{ scale: pressed ? 0.97 : 1 }],
        })}>
        <Ionicons name="refresh" size={18} color="#FFF8F4" />
      </Pressable>
    </View>
  );
};

const HomeScreen = () => {
  const [dailyTracking, setDailyTracking] = useState<HomeStatus>();
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();
  const addFoodModalRef = useRef<AddFoodModalHandle>(null);
  const userId = useAuthStore((state) => state.user?.id);
  const pendingScanResult = usePendingScanFoodStore((state) => state.pendingScanResult);
  const [foods, setFoods] = useState<Meal[]>();
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const formattedDate = `${year}-${month}-${day}`;
  

  const fetchDailyTracking = useCallback(async () => {
    if (!userId) {
      setDailyTracking(undefined);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(undefined);

    try {
      const response = await getDailyTrackingService();
      setDailyTracking(response ?? undefined);
    } catch (error) {
      console.error('Error fetching daily tracking:', error);
      setDailyTracking(undefined);
      setErrorMessage('Chưa thể tải dữ liệu hôm nay. Thử lại sau một lát.');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const fetchFoodDailyTracking = useCallback(async () => {
    if (!userId) {
      setFoods(undefined);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(undefined);

    try {
      const response = await getFoodDailyTrackingService(formattedDate);
      setFoods(response?.meals);
    } catch (error) {
      console.error('Error fetching daily tracking:', error);
      setFoods(undefined);
      setErrorMessage('Chưa thể tải dữ liệu hôm nay. Thử lại sau một lát.');
    } finally {
      setIsLoading(false);
    }
  }, [userId, formattedDate]);
    

  useEffect(() => {
    fetchDailyTracking();
    fetchFoodDailyTracking();
  }, [fetchDailyTracking, fetchFoodDailyTracking]);

  useEffect(() => {
    if (pendingScanResult) {
      addFoodModalRef.current?.present('SNACK');
    }
  }, [pendingScanResult]);

  const openAddFoodModal = (mealTime: MealTime = 'SNACK') => {
    addFoodModalRef.current?.present(mealTime);
  };

  const totalCalories = dailyTracking?.totalCalories ?? 0;
  const targetCalories = dailyTracking?.targetCalories ?? 0;
  const remainingCalories = Math.max(targetCalories - totalCalories, 0);
  const progressPercent =
    targetCalories > 0 ? Math.round((totalCalories / targetCalories) * 100) : 0;

  return (
    <>
      <SafeAreaView className="flex-1 bg-[#EEF3E4]" edges={['top']}>
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingTop: 14,
            paddingBottom: 36,
          }}>
          <View className="flex-1">
            <Header />

            <FadeInView delay={40}>
              <View
                className="mt-6 rounded-[34px] bg-[#D8E5C1] p-1.5"
                style={{
                  shadowColor: '#5F7842',
                  shadowOffset: { width: 0, height: 22 },
                  shadowOpacity: 0.12,
                  shadowRadius: 28,
                  elevation: 7,
                }}>
                <View className="overflow-hidden rounded-[29px] bg-[#24311E]/10 px-5 pb-5 pt-5">
                  <View className="flex-row items-start justify-between">
                    <View className="min-w-0 flex-1">
                      <Text className="font-beVietnamProMedium text-xs text-[#C5D6A8]">
                        Cân bằng ngày
                      </Text>
                      <Text className="mt-2 font-plusJakartaBold text-[28px]  text-primary/100">
                        Năng lượng còn lại
                      </Text>
                    </View>

                    <View className="ml-3 rounded-full bg-white/10 px-3 py-2">
                      <Text className="font-plusJakartaBold text-sm text-[#DCEAC3]">
                        {Math.min(progressPercent, 100)}%
                      </Text>
                    </View>
                  </View>

                  {isLoading ? <SummarySkeleton /> : <ProgressCircle data={dailyTracking} />}

                  <View className="flex-row gap-3">
                    <DailyMetric
                      icon="flame-outline"
                      label="Đã nạp"
                      activeColor={dailyTracking?.statusColor}
                      value={`${totalCalories.toLocaleString()} kcal`}
                    />
                    <DailyMetric
                      icon="leaf-outline"
                      label="Còn lại"
                      value={`${remainingCalories.toLocaleString()} kcal`}
                      tone="accent"
                    />
                  </View>

                  <View className="mt-3 rounded-[22px] bg-white/10 px-4 py-3">
                    <Text className="text-white/68 font-beVietnamPro text-sm leading-5">
                      Mục tiêu ngày: {targetCalories.toLocaleString()} kcal. Cập nhật sau mỗi lần
                      thêm món.
                    </Text>
                  </View>
                </View>
              </View>
            </FadeInView>

            {errorMessage ? (
              <ErrorBanner message={errorMessage} onRetry={fetchDailyTracking} />
            ) : null}

            <FadeInView delay={120}>
              <NutritionSummary
                carbs={dailyTracking?.totalCarbs ?? 0}
                protein={dailyTracking?.totalProtein ?? 0}
                fat={dailyTracking?.totalFat ?? 0}
               
                onAddMealDaily={() => openAddFoodModal('SNACK')}
              />
            </FadeInView>

            <FadeInView delay={200}>
              <TodayMeals
                meals={foods ?? []}
                onAddMeal={(mealTime) => openAddFoodModal(toMealTime(mealTime))}
              />
            </FadeInView>
          </View>
        </ScrollView>
      </SafeAreaView>

      <AddFoodModal
        ref={addFoodModalRef}
        onAdded={() => {
          void fetchDailyTracking();
          void fetchFoodDailyTracking();
        }}
      />
    </>
  );
};

export default HomeScreen;
