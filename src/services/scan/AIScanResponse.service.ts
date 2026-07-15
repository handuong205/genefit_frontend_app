import { axiosClient } from '@/api/axios';
import type { RawFoodItem, RawScanResult, ScanResult } from '@/model/scan/AIResponseModel';

type ScanApiResponse = RawScanResult | { data?: RawScanResult | null; message?: string | null };

const toNumber = (value?: number | null, fallback = 0) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const normalizeFood = (food: RawFoodItem): ScanResult['foods'][number] => ({
  foodName: food.foodName?.trim() || 'Không xác định',
  calories: toNumber(food.calories),
  protein: toNumber(food.protein),
  carbs: toNumber(food.carbs),
  fat: toNumber(food.fat),
  quantity: toNumber(food.quantity, 1),
  unit: food.unit?.trim() || 'phần',
});

const sumFoods = (
  foods: ScanResult['foods'],
  field: keyof Pick<ScanResult['foods'][number], 'calories' | 'protein' | 'carbs' | 'fat'>
) => foods.reduce((total, food) => total + food[field], 0);

const extractScanPayload = (response: ScanApiResponse): RawScanResult => {
  if ('data' in response && response.data) {
    return {
      message: response.message ?? response.data.message,
      ...response.data,
    };
  }

  return response as RawScanResult;
};

const normalizeScanResult = (response: ScanApiResponse): ScanResult => {
  const payload = extractScanPayload(response);
  const foods = Array.isArray(payload.foods) ? payload.foods.map(normalizeFood) : [];

  return {
    scanId: payload.scanId ?? undefined,
    message: payload.message?.trim() || 'Scan món ăn thành công',
    foods,
    totalCalories: toNumber(payload.totalCalories, sumFoods(foods, 'calories')),
    totalProtein: toNumber(payload.totalProtein, sumFoods(foods, 'protein')),
    totalCarbs: toNumber(payload.totalCarbs, sumFoods(foods, 'carbs')),
    totalFat: toNumber(payload.totalFat, sumFoods(foods, 'fat')),
    confidence: toNumber(payload.confidence),
    note: payload.note?.trim() || 'Calories và dinh dưỡng chỉ là ước lượng từ hình ảnh.',
    source: payload.source?.trim() || 'GEMINI_IMAGE_SCAN',
  };
};

export const AIScanResponseService = async (
  guestId?: number,
  image?: { uri: string; name: string; type: string }
): Promise<ScanResult> => {
  const formData = new FormData();

  if (image) {
    formData.append('image', {
      uri: image.uri,
      name: image.name,
      type: image.type,
    } as any);
  }

  const res = await axiosClient.post<ScanApiResponse>(
    '/api/food-evaluation/scan-and-evaluate',
    formData,
    {
      params: {
        guestId,
      },
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return normalizeScanResult(res.data);
};
