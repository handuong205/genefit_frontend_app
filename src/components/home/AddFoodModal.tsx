import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  BottomSheetBackdrop,
  BottomSheetFlatList,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import type { ComponentProps } from 'react';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';

import type { RootStackParamList } from '@/navigation/Navigations';
import { useAuthStore } from '@/store/useAuthStore';
import { usePendingScanFoodStore } from '@/store/usePendingScanFoodStore';

import type { AddFoodToMealResponse, MealTime } from './food/models/postDailtMealBody.model';
import type { FoodSearchItem } from './food/models/searchFoodBody.model';
import { postDailyMealService } from './food/services/postDailyMeal.service';
import { searchFoodService } from './food/services/searchFood.service';

type AddFoodModalProps = {
  onClose?: () => void;
  onAdded?: (response: AddFoodToMealResponse) => void;
};

export type AddFoodModalHandle = {
  present: (mealTime?: MealTime) => void;
  dismiss: () => void;
};

type ActiveTab = 'search' | 'manual';

type ManualForm = {
  foodName: string;
  calories: string;
  protein: string;
  carbs: string;
  fat: string;
  quantity: string;
};

type ManualInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'decimal-pad';
};

const PAGE_SIZE = 6;

const MEAL_OPTIONS: {
  value: MealTime;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
}[] = [
  { value: 'BREAKFAST', label: 'Sáng', icon: 'weather-sunny' },
  { value: 'LUNCH', label: 'Trưa', icon: 'white-balance-sunny' },
  { value: 'DINNER', label: 'Tối', icon: 'weather-night' },
  { value: 'SNACK', label: 'Ăn nhẹ', icon: 'food-apple' },
];

const EMPTY_FORM: ManualForm = {
  foodName: '',
  calories: '',
  protein: '',
  carbs: '',
  fat: '',
  quantity: '1',
};

const numberFromText = (value: string) => {
  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : undefined;
};

const numberToText = (value?: number | null) => {
  if (value == null || Number.isNaN(value)) return '';
  return String(Math.round(value * 10) / 10);
};

const getTotalValue = (value: number | undefined, fallback: number) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return fallback;
};

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }

  return 'Có lỗi xảy ra, vui lòng thử lại.';
};

const submitShadowStyle = {
  shadowColor: '#456805',
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.22,
  shadowRadius: 18,
  elevation: 5,
};

const ManualInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: ManualInputProps) => {
  return (
    <View className="flex-1">
      <Text className="mb-2 font-beVietnamProMedium text-xs text-textSecondary">{label}</Text>
      <BottomSheetTextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#9AA28F"
        className="rounded-[22px] bg-white px-4 py-4 font-beVietnamPro text-base text-text"
      />
    </View>
  );
};

const AddFoodModal = forwardRef<AddFoodModalHandle, AddFoodModalProps>(
  ({ onClose, onAdded }, ref) => {
    const bottomSheetModalRef = useRef<BottomSheetModal>(null);
    const snapPoints = useMemo(() => ['72%', '96%'], []);
    const navigation = useNavigation<NavigationProp<RootStackParamList>>();
    const userId = useAuthStore((state) => state.user?.id);
    const pendingScanResult = usePendingScanFoodStore((state) => state.pendingScanResult);
    const clearPendingScanResult = usePendingScanFoodStore((state) => state.clearPendingScanResult);

    const [activeTab, setActiveTab] = useState<ActiveTab>('search');
    const [mealTime, setMealTime] = useState<MealTime>('SNACK');
    const [manualForm, setManualForm] = useState<ManualForm>(EMPTY_FORM);
    const [scanId, setScanId] = useState<number | undefined>();
    const [searchKeyword, setSearchKeyword] = useState('');
    const [foods, setFoods] = useState<FoodSearchItem[]>([]);
    const [selectedFood, setSelectedFood] = useState<FoodSearchItem | null>(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSheetVisible, setIsSheetVisible] = useState(false);

    const selectedMeal = useMemo(
      () => MEAL_OPTIONS.find((option) => option.value === mealTime),
      [mealTime]
    );

    const quantity = numberFromText(manualForm.quantity);
    const hasValidQuantity = Boolean(quantity && quantity > 0);
    const canSubmit =
      !isSubmitting &&
      hasValidQuantity &&
      (activeTab === 'search' ? Boolean(selectedFood) : Boolean(manualForm.foodName.trim()));

    const submitHint = useMemo(() => {
      if (activeTab === 'search') {
        return selectedFood ? selectedFood.foodName : 'Chọn một món để thêm vào hôm nay';
      }

      if (!manualForm.foodName.trim()) return 'Nhập tên món để tiếp tục';
      if (!hasValidQuantity) return 'Số lượng cần lớn hơn 0';
      return `${manualForm.foodName.trim()} · ${selectedMeal?.label ?? 'Ăn nhẹ'}`;
    }, [activeTab, hasValidQuantity, manualForm.foodName, selectedFood, selectedMeal?.label]);

    const resetState = useCallback(() => {
      setActiveTab('search');
      setManualForm(EMPTY_FORM);
      setScanId(undefined);
      setSearchKeyword('');
      setFoods([]);
      setSelectedFood(null);
      setPage(1);
      setHasMore(false);
      setSearchError(null);
    }, []);

    const presentSheet = useCallback((nextMealTime: MealTime = 'SNACK') => {
      setMealTime(nextMealTime);
      setIsSheetVisible(true);
      requestAnimationFrame(() => {
        bottomSheetModalRef.current?.present();
      });
    }, []);

    const dismissSheet = useCallback(() => {
      bottomSheetModalRef.current?.dismiss();
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        present: presentSheet,
        dismiss: dismissSheet,
      }),
      [dismissSheet, presentSheet]
    );

    const closeModal = useCallback(() => {
      if (isSubmitting) return;
      dismissSheet();
      resetState();
      setIsSheetVisible(false);
      onClose?.();
    }, [dismissSheet, isSubmitting, onClose, resetState]);

    const renderBackdrop = useCallback(
      (props: ComponentProps<typeof BottomSheetBackdrop>) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.48}
          pressBehavior={isSubmitting ? 'none' : 'close'}
        />
      ),
      [isSubmitting]
    );

    const handleSheetDismiss = useCallback(() => {
      if (isSheetVisible && !isSubmitting) {
        resetState();
        setIsSheetVisible(false);
        onClose?.();
      }
    }, [isSheetVisible, isSubmitting, onClose, resetState]);

    useEffect(() => {
      if (!isSheetVisible && !pendingScanResult) {
        resetState();
      }
    }, [isSheetVisible, pendingScanResult, resetState]);

    useEffect(() => {
      if (!isSheetVisible || !pendingScanResult) return;

      const totalFromFoods = pendingScanResult.foods.reduce(
        (acc, food) => ({
          calories: acc.calories + getTotalValue(food.calories, 0),
          protein: acc.protein + getTotalValue(food.protein, 0),
          carbs: acc.carbs + getTotalValue(food.carbs, 0),
          fat: acc.fat + getTotalValue(food.fat, 0),
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );

      const foodName =
        pendingScanResult.foods
          .map((food) => food.foodName)
          .filter(Boolean)
          .join(', ') ||
        pendingScanResult.message ||
        'Món ăn đã scan';

      setActiveTab('manual');
      setSelectedFood(null);
      setScanId(pendingScanResult.scanId);
      setManualForm({
        foodName,
        calories: numberToText(
          getTotalValue(pendingScanResult.totalCalories, totalFromFoods.calories)
        ),
        protein: numberToText(
          getTotalValue(pendingScanResult.totalProtein, totalFromFoods.protein)
        ),
        carbs: numberToText(getTotalValue(pendingScanResult.totalCarbs, totalFromFoods.carbs)),
        fat: numberToText(getTotalValue(pendingScanResult.totalFat, totalFromFoods.fat)),
        quantity: '1',
      });
      clearPendingScanResult();
    }, [clearPendingScanResult, isSheetVisible, pendingScanResult]);

    const updateManualField = (field: keyof ManualForm, value: string) => {
      setManualForm((current) => ({
        ...current,
        [field]: value,
      }));
    };

    const fetchFoods = useCallback(
      async (nextPage: number, append = false) => {
        if (append) {
          setIsLoadingMore(true);
        } else {
          setIsSearching(true);
        }
        setSearchError(null);

        try {
          const res = await searchFoodService({
            searchCondition: {
              keyword: searchKeyword.trim(),
            },
            pageInfo: { pageNum: nextPage, pageSize: PAGE_SIZE },
          });

          const nextFoods = res?.content ?? [];
          const responsePage = res?.pageInfo?.pageNum ?? nextPage;
          const totalPage = res?.pageInfo?.totalPage;

          setFoods((current) => {
            if (!append) {
              return nextFoods;
            }

            const existingIds = new Set(current.map((food) => food.foodId));
            const mergedFoods = nextFoods.filter((food) => !existingIds.has(food.foodId));

            return [...current, ...mergedFoods];
          });
          setPage(responsePage);
          setHasMore(totalPage != null ? responsePage < totalPage : nextFoods.length >= PAGE_SIZE);
        } catch (error) {
          setSearchError(getErrorMessage(error));
        } finally {
          setIsSearching(false);
          setIsLoadingMore(false);
        }
      },
      [searchKeyword]
    );

    useEffect(() => {
      if (!isSheetVisible || activeTab !== 'search') return;

      const timeout = setTimeout(() => {
        setSelectedFood(null);
        fetchFoods(1, false);
      }, 350);

      return () => clearTimeout(timeout);
    }, [activeTab, fetchFoods, isSheetVisible, searchKeyword]);

    const loadMoreFoods = () => {
      if (!hasMore || isSearching || isLoadingMore) return;
      fetchFoods(page + 1, true);
    };

    const openScanScreen = () => {
      dismissSheet();
      setIsSheetVisible(false);
      onClose?.();
      requestAnimationFrame(() => {
        navigation.navigate('Scan', { returnToAddFood: true });
      });
    };

    const submitFood = async () => {
      if (!userId) {
        Alert.alert('Bạn chưa đăng nhập', 'Vui lòng đăng nhập lại để thêm món ăn.');
        return;
      }

      if (!hasValidQuantity) {
        Alert.alert('Thiếu số lượng', 'Vui lòng nhập số lượng lớn hơn 0.');
        return;
      }

      if (activeTab === 'search' && !selectedFood) {
        Alert.alert('Chưa chọn món', 'Chọn một món trong danh sách hoặc chuyển sang nhập tay.');
        return;
      }

      if (activeTab === 'manual' && !manualForm.foodName.trim()) {
        Alert.alert('Thiếu tên món', 'Vui lòng nhập tên món ăn.');
        return;
      }

      const payload =
        activeTab === 'search' && selectedFood
          ? {
              userId,
              foodId: selectedFood.foodId,
              quantity: quantity ?? 1,
              mealTime,
            }
          : {
              userId,
              scanId,
              foodName: manualForm.foodName.trim(),
              calories: numberFromText(manualForm.calories),
              protein: numberFromText(manualForm.protein),
              carbs: numberFromText(manualForm.carbs),
              fat: numberFromText(manualForm.fat),
              quantity: quantity ?? 1,
              mealTime,
            };

      setIsSubmitting(true);

      try {
        const response = await postDailyMealService(payload);
        Alert.alert('Đã thêm món', response.message ?? 'Món ăn đã được thêm vào hôm nay.');
        onAdded?.(response);
        closeModal();
      } catch (error) {
        Alert.alert('Không thể thêm món', getErrorMessage(error));
      } finally {
        setIsSubmitting(false);
      }
    };

    const renderFoodItem = ({ item }: { item: FoodSearchItem }) => {
      const isSelected = selectedFood?.foodId === item.foodId;

      return (
        <Pressable
          onPress={() => {
            setSelectedFood(item);
            updateManualField('quantity', manualForm.quantity || '1');
          }}
          className={`mb-3 rounded-[26px] border px-4 py-4 ${
            isSelected ? 'border-primary bg-[#E7F0D4]' : 'border-[#E5EAD8] bg-white'
          }`}
          style={({ pressed }) => ({
            transform: [{ scale: pressed ? 0.99 : 1 }],
          })}>
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="font-plusJakartaBold text-base text-text">{item.foodName}</Text>
              <Text className="mt-1 font-beVietnamPro text-sm text-textSecondary">
                {numberToText(item.calories) || 0} kcal
                {item.carbs != null ? ` · Carb ${numberToText(item.carbs)}g` : ''}
                {item.fat != null ? ` · Fat ${numberToText(item.fat)}g` : ''}
              </Text>
            </View>

            <View
              className={`h-8 w-8 items-center justify-center rounded-full ${
                isSelected ? 'bg-primary' : 'bg-[#EEF2E4]'
              }`}>
              <MaterialCommunityIcons
                name={isSelected ? 'check' : 'plus'}
                size={18}
                color={isSelected ? '#FFF' : '#456805'}
              />
            </View>
          </View>
        </Pressable>
      );
    };

    return (
      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        enablePanDownToClose={!isSubmitting}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        onDismiss={handleSheetDismiss}
        handleIndicatorStyle={{ backgroundColor: '#D4DAC8', height: 6, width: 56 }}
        backgroundStyle={{ backgroundColor: '#F7FAEF', borderRadius: 36 }}>
        <View className="flex-1 px-5 pb-4 pt-2">
          <View className="flex-row items-center justify-between">
            <View className="min-w-0 flex-1">
              <Text className="font-beVietnamProMedium text-xs text-primary">
                {selectedMeal?.label ?? 'Bữa ăn'}
              </Text>
              <Text className="mt-1 font-plusJakartaBold text-[26px] leading-8 text-text">
                Thêm món ăn
              </Text>
            </View>

            <View className="ml-3 flex-row gap-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quét món ăn bằng camera"
                onPress={openScanScreen}
                className="h-12 w-12 items-center justify-center rounded-[18px] bg-[#E7F0D4]"
                style={({ pressed }) => ({
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}>
                <MaterialCommunityIcons name="camera-plus" size={24} color="#456805" />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng thêm món"
                onPress={closeModal}
                className="h-12 w-12 items-center justify-center rounded-[18px] bg-white"
                style={({ pressed }) => ({
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}>
                <MaterialCommunityIcons name="close" size={24} color="#6B7260" />
              </Pressable>
            </View>
          </View>

          <View className="mt-5 rounded-[28px] bg-[#E7EEDB] p-1">
            <View className="flex-row gap-1">
              {MEAL_OPTIONS.map((option) => {
                const isSelected = mealTime === option.value;

                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setMealTime(option.value)}
                    className={`flex-1 items-center justify-center rounded-[22px] py-3 ${
                      isSelected ? 'bg-primary' : ''
                    }`}
                    style={({ pressed }) => ({
                      transform: [{ scale: pressed ? 0.98 : 1 }],
                    })}>
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={18}
                      color={isSelected ? '#FFF' : '#6B7260'}
                    />
                    <Text
                      className={`mt-1 font-beVietnamProMedium text-[11px] ${
                        isSelected ? 'text-white' : 'text-textSecondary'
                      }`}>
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="mt-4 flex-row rounded-[26px] bg-white p-1">
            <Pressable
              onPress={() => setActiveTab('search')}
              className={`flex-1 rounded-[21px] py-3 ${activeTab === 'search' ? 'bg-text' : ''}`}>
              <Text
                className={`text-center font-beVietnamProBold text-sm ${
                  activeTab === 'search' ? 'text-white' : 'text-textSecondary'
                }`}>
                Tìm món
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab('manual')}
              className={`flex-1 rounded-[21px] py-3 ${activeTab === 'manual' ? 'bg-text' : ''}`}>
              <Text
                className={`text-center font-beVietnamProBold text-sm ${
                  activeTab === 'manual' ? 'text-white' : 'text-textSecondary'
                }`}>
                Nhập tay
              </Text>
            </Pressable>
          </View>

          <View className="mt-4 flex-1">
            {activeTab === 'search' ? (
              <View className="flex-1">
                <View className="flex-row items-center rounded-[26px] bg-white px-4 py-2">
                  <MaterialCommunityIcons name="magnify" size={22} color="#6B7260" />
                  <BottomSheetTextInput
                    value={searchKeyword}
                    onChangeText={setSearchKeyword}
                    placeholder="Tìm phở, cơm gà, salad..."
                    placeholderTextColor="#9AA28F"
                    className="ml-3 flex-1 py-3 font-beVietnamPro text-base text-text"
                  />
                </View>

                {selectedFood ? (
                  <View className="mt-3 flex-row items-center justify-between rounded-[26px] bg-[#E7F0D4] px-4 py-3">
                    <View className="flex-1 pr-3">
                      <Text className="font-beVietnamProBold text-primary">Đã chọn</Text>
                      <Text className="mt-1 font-beVietnamPro text-text">
                        {selectedFood.foodName}
                      </Text>
                    </View>
                    <BottomSheetTextInput
                      value={manualForm.quantity}
                      onChangeText={(value) => updateManualField('quantity', value)}
                      keyboardType="decimal-pad"
                      className="h-11 w-20 rounded-[18px] bg-white text-center font-plusJakartaBold text-text"
                    />
                  </View>
                ) : null}

                {isSearching ? (
                  <View className="h-48 items-center justify-center">
                    <ActivityIndicator color="#88B04B" />
                    <Text className="mt-3 font-beVietnamPro text-textSecondary">
                      Đang tìm món...
                    </Text>
                  </View>
                ) : (
                  <BottomSheetFlatList
                    data={foods}
                    keyExtractor={(item) => String(item.foodId)}
                    renderItem={renderFoodItem}
                    onEndReached={loadMoreFoods}
                    onEndReachedThreshold={0.35}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ paddingTop: 12, paddingBottom: 18 }}
                    ListEmptyComponent={
                      <View className="h-44 items-center justify-center rounded-[26px] bg-white px-5">
                        <MaterialCommunityIcons name="food-off" size={34} color="#A7B097" />
                        <Text className="mt-3 text-center font-beVietnamProBold text-text">
                          Không tìm thấy món phù hợp
                        </Text>
                        <Text className="mt-1 text-center font-beVietnamPro text-sm leading-5 text-textSecondary">
                          Nhập tay hoặc bấm camera để AI nhận diện món ăn.
                        </Text>
                      </View>
                    }
                    ListFooterComponent={
                      isLoadingMore ? (
                        <View className="py-3">
                          <ActivityIndicator color="#88B04B" />
                        </View>
                      ) : null
                    }
                  />
                )}

                {searchError ? (
                  <Text className="mt-2 text-center font-beVietnamPro text-sm text-red-500">
                    {searchError}
                  </Text>
                ) : null}
              </View>
            ) : (
              <BottomSheetScrollView
                className="flex-1"
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 18 }}>
                {scanId ? (
                  <View className="mb-3 flex-row items-center rounded-[26px] bg-[#E7F0D4] px-4 py-3">
                    <MaterialCommunityIcons name="star-four-points" size={22} color="#456805" />
                    <Text className="ml-2 flex-1 font-beVietnamProBold text-sm text-primary">
                      Đã nhận dữ liệu từ scan #{scanId}
                    </Text>
                  </View>
                ) : null}

                <View className="rounded-[28px] bg-white/70 p-3">
                  <ManualInput
                    label="Tên món"
                    value={manualForm.foodName}
                    onChangeText={(value) => updateManualField('foodName', value)}
                    placeholder="Ví dụ: Cơm gà xối mỡ"
                  />

                  <View className="mt-3 flex-row gap-3">
                    <ManualInput
                      label="Calories"
                      value={manualForm.calories}
                      onChangeText={(value) => updateManualField('calories', value)}
                      keyboardType="decimal-pad"
                      placeholder="0"
                    />
                    <View className="w-28">
                      <ManualInput
                        label="Số lượng"
                        value={manualForm.quantity}
                        onChangeText={(value) => updateManualField('quantity', value)}
                        keyboardType="decimal-pad"
                        placeholder="1"
                      />
                    </View>
                  </View>

                  <View className="mt-3 flex-row gap-3">
                    <ManualInput
                      label="Protein"
                      value={manualForm.protein}
                      onChangeText={(value) => updateManualField('protein', value)}
                      keyboardType="decimal-pad"
                      placeholder="0g"
                    />
                    <ManualInput
                      label="Carbs"
                      value={manualForm.carbs}
                      onChangeText={(value) => updateManualField('carbs', value)}
                      keyboardType="decimal-pad"
                      placeholder="0g"
                    />
                    <ManualInput
                      label="Fat"
                      value={manualForm.fat}
                      onChangeText={(value) => updateManualField('fat', value)}
                      keyboardType="decimal-pad"
                      placeholder="0g"
                    />
                  </View>
                </View>
              </BottomSheetScrollView>
            )}
          </View>

          <View className="border-t border-[#E4EAD9] bg-[#F7FAEF] pt-3">
            <View className="mb-3 flex-row items-center">
              <View className="h-10 w-10 items-center justify-center rounded-[16px] bg-[#E7F0D4]">
                <MaterialCommunityIcons
                  name={canSubmit ? 'check-circle' : 'information-outline'}
                  size={22}
                  color="#456805"
                />
              </View>
              <Text className="ml-3 flex-1 font-beVietnamPro text-sm leading-5 text-textSecondary">
                {submitHint}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Thêm món vào hôm nay"
              onPress={submitFood}
              disabled={!canSubmit}
              className={`h-14 items-center justify-center rounded-[24px] ${
                canSubmit ? 'bg-primary' : 'bg-[#B8CAA0]'
              }`}
              style={({ pressed }) => [
                canSubmit ? submitShadowStyle : null,
                {
                  opacity: pressed && canSubmit ? 0.9 : 1,
                  transform: [{ scale: pressed && canSubmit ? 0.98 : 1 }],
                },
              ]}>
              {isSubmitting ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text className="font-plusJakartaBold text-base text-white">Thêm vào hôm nay</Text>
              )}
            </Pressable>
          </View>
        </View>
      </BottomSheetModal>
    );
  }
);

AddFoodModal.displayName = 'AddFoodModal';

export default AddFoodModal;
