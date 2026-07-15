import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '@/theme/colors.theme';
import * as ImagePicker from 'expo-image-picker';
import Slider from '@react-native-community/slider';
import { BottomSheetBackdrop, BottomSheetModal, BottomSheetView } from '@gorhom/bottom-sheet';
import { AIScanResponseService } from '@/services/scan/AIScanResponse.service';
import { useAuthStore } from '@/store/useAuthStore';
import { ScanResult } from '@/model/scan/AIResponseModel';
import type { RootStackParamList } from '@/navigation/Navigations';
import { usePendingScanFoodStore } from '@/store/usePendingScanFoodStore';

const formatNumber = (value?: number, digits = 1) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '0';
  return value.toLocaleString('vi-VN', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
};

const getConfidenceLabel = (confidence?: number) => {
  const normalizedConfidence = typeof confidence === 'number' ? confidence : 0;

  if (normalizedConfidence >= 0.75) return 'Độ tin cậy cao';
  if (normalizedConfidence >= 0.4) return 'Cần kiểm tra lại';
  return 'Độ tin cậy thấp';
};

const extractErrorMessage = (value: unknown): string | undefined => {
  if (!value || typeof value !== 'object') return undefined;

  const record = value as { message?: unknown; data?: unknown };

  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message;
  }

  return extractErrorMessage(record.data);
};

const ScanScreen = () => {
  const [permission, requestPermission] = useCameraPermissions();
  const [AIResponse, setAIResponse] = useState<ScanResult | null>(null);
  const [flash, setFlash] = useState<'off' | 'on'>('off');
  const [zoom, setZoom] = useState(0);
  const [facing, setFacing] = useState<CameraType>('back');
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const cameraRef = useRef<CameraView>(null);
  const bottomSheetModalRef = useRef<BottomSheetModal>(null);
  const snapPoints = useMemo(() => ['72%', '92%'], []);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Scan'>>();
  const shouldReturnToAddFood = Boolean(route.params?.returnToAddFood);
  const user = useAuthStore((state) => state.user);
  const setPendingScanResult = usePendingScanFoodStore((state) => state.setPendingScanResult);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        pressBehavior="close"
      />
    ),
    []
  );

  if (!permission) {
    return <View className="flex-1 justify-center bg-black" />;
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 justify-center bg-black px-4">
        <Text className="mb-5 text-center text-white">
          Ứng dụng cần quyền truy cập Camera để quét món ăn.
        </Text>
        <Button onPress={requestPermission} title="ấp quyền Camera" />
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current) return;

    const photo = await cameraRef.current.takePictureAsync({
      quality: 0.8,
      skipProcessing: false,
    });

    setPreviewImage(photo.uri);
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: true,
    });

    if (!result.canceled) {
      setPreviewImage(result.assets[0].uri);
    }
  };

  const confirmImage = async () => {
    if (!previewImage || isUploading) return;

    setIsUploading(true);
    setAIResponse(null);
    setScanError(null);
    bottomSheetModalRef.current?.present();

    try {
      const res = await AIScanResponseService(user?.id, {
        uri: previewImage,
        name: `scan_${Date.now()}.jpg`,
        type: 'image/jpeg',
      });
      

      setAIResponse(res);
    } catch (error) {
      const message = extractErrorMessage(error) ?? 'Không thể quét ảnh. Vui lòng thử lại.';

      bottomSheetModalRef.current?.dismiss();
      setScanError(message);
      Alert.alert('Không thể quét ảnh', message);
    } finally {
      setIsUploading(false);
    }
  };

  const retakePhoto = () => {
    setPreviewImage(null);
    setAIResponse(null);
    setScanError(null);
  };

  const closeBottomSheet = () => {
    bottomSheetModalRef.current?.dismiss();
    setPreviewImage(null);
    setAIResponse(null);
    setScanError(null);
  };

  const addScanResultToMeal = () => {
    if (!AIResponse || AIResponse.foods.length === 0) return;

    setPendingScanResult(AIResponse);
    bottomSheetModalRef.current?.dismiss();
    setPreviewImage(null);
    setAIResponse(null);
    setScanError(null);
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-black">
      {previewImage ? (
        <Image
          source={{ uri: previewImage }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          resizeMode="contain"
        />
      ) : (
        <CameraView
          ref={cameraRef}
          style={{ flex: 1 }}
          facing={facing}
          zoom={zoom}
          enableTorch={flash === 'on'}
        />
      )}

      <TouchableOpacity className="absolute left-5 top-14" onPress={() => navigation.goBack()}>
        <MaterialCommunityIcons name="arrow-left" size={32} color={COLORS.primary} />
      </TouchableOpacity>

      {previewImage ? (
        <View className="absolute bottom-20 left-0 right-0 flex-row items-center justify-around px-8">
          <TouchableOpacity
            onPress={retakePhoto}
            disabled={isUploading}
            className="h-14 items-center justify-center rounded-2xl bg-gray-600 px-6">
            <Text className="font-beVietnamPro text-lg text-white">Chụp lại</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={confirmImage}
            disabled={isUploading}
            className="h-14 items-center justify-center rounded-2xl bg-[#88B04B] px-6">
            <Text className="font-beVietnamPro text-lg text-white">Dùng ảnh này</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <TouchableOpacity
            className="absolute right-5 top-14"
            onPress={() => setFlash(flash === 'on' ? 'off' : 'on')}>
            <MaterialCommunityIcons
              name={flash === 'on' ? 'flash' : 'flash-off'}
              size={30}
              color={COLORS.white || '#FFF'}
            />
          </TouchableOpacity>

          <View className="absolute left-5 right-5" style={{ bottom: 170 }}>
            <Text className="mb-2 text-center text-white">{(1 + zoom * 9).toFixed(1)}x</Text>
            <Slider minimumValue={0} maximumValue={1} value={zoom} onValueChange={setZoom} />
          </View>

          <View className="absolute bottom-20 left-0 right-0 flex-row items-center justify-between px-8">
            <TouchableOpacity
              onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
              className="h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
              <MaterialCommunityIcons name="camera-flip" size={28} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={takePhoto}
              className="h-24 w-24 items-center justify-center rounded-full bg-[#88B04B]">
              <View className="h-20 w-20 rounded-full bg-white" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={pickImage}
              className="h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
              <MaterialCommunityIcons name="image" size={28} color="#FFF" />
            </TouchableOpacity>
          </View>
        </>
      )}

      <BottomSheetModal
        ref={bottomSheetModalRef}
        index={0}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={{ backgroundColor: '#D1D5DB', width: 48, height: 6 }}
        backgroundStyle={{ borderRadius: 24 }}>
        <BottomSheetView style={{ flex: 1, padding: 24 }}>
          {isUploading ? (
            <View className="flex-1 items-center justify-center gap-4">
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text className="text-center text-lg font-medium">Đang quét ảnh...</Text>
            </View>
          ) : scanError ? (
            <View className="flex-1 items-center justify-center gap-4">
              <Text className="text-center text-lg font-medium text-red-500">{scanError}</Text>
              <TouchableOpacity
                onPress={closeBottomSheet}
                className="h-12 items-center justify-center rounded-2xl bg-[#88B04B] px-6">
                <Text className="font-beVietnamPro text-white">Đóng</Text>
              </TouchableOpacity>
            </View>
          ) : AIResponse ? (
            <View className="flex-1 gap-3">
              <View>
                <Text className="text-center text-xl font-bold text-text">
                  {AIResponse.message}
                </Text>
                {AIResponse.scanId ? (
                  <Text className="mt-1 text-center text-xs text-gray-500">
                    Scan #{AIResponse.scanId} · {AIResponse.source}
                  </Text>
                ) : null}
              </View>

              <View className="rounded-2xl bg-[#F0F6E8] px-4 py-4">
                <Text className="text-center text-4xl font-bold text-[#88B04B]">
                  {formatNumber(AIResponse.totalCalories, 0)} kcal
                </Text>
                <Text className="mt-1 text-center text-sm text-gray-600">
                  {getConfidenceLabel(AIResponse.confidence)} ·{' '}
                  {formatNumber(AIResponse.confidence * 100, 0)}%
                </Text>
              </View>

              <View className="flex-row justify-between gap-2">
                <View className="flex-1 rounded-2xl bg-gray-100 p-3">
                  <Text className="text-center text-xs text-gray-500">Protein</Text>
                  <Text className="text-center font-bold text-text">
                    {formatNumber(AIResponse.totalProtein)}g
                  </Text>
                </View>
                <View className="flex-1 rounded-2xl bg-gray-100 p-3">
                  <Text className="text-center text-xs text-gray-500">Carbs</Text>
                  <Text className="text-center font-bold text-text">
                    {formatNumber(AIResponse.totalCarbs)}g
                  </Text>
                </View>
                <View className="flex-1 rounded-2xl bg-gray-100 p-3">
                  <Text className="text-center text-xs text-gray-500">Fat</Text>
                  <Text className="text-center font-bold text-text">
                    {formatNumber(AIResponse.totalFat)}g
                  </Text>
                </View>
              </View>

              <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
                {AIResponse.foods.length > 0 ? (
                  AIResponse.foods.map((food, index) => (
                    <View
                      key={`${food.foodName}-${index}`}
                      className="border-b border-gray-200 py-3">
                      <View className="flex-row items-start justify-between gap-3">
                        <View className="flex-1">
                          <Text className="font-beVietnamPro text-base font-semibold text-text">
                            {food.foodName}
                          </Text>
                          <Text className="mt-1 font-beVietnamPro text-gray-500">
                            {formatNumber(food.quantity)} {food.unit} ·{' '}
                            {formatNumber(food.calories, 0)} kcal
                          </Text>
                        </View>
                        <Text className="font-beVietnamPro text-xs text-gray-500">
                          P {formatNumber(food.protein)}g · C {formatNumber(food.carbs)}g · F{' '}
                          {formatNumber(food.fat)}g
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <View className="items-center justify-center rounded-2xl bg-gray-100 px-4 py-6">
                    <MaterialCommunityIcons name="food-off" size={34} color="#9CA3AF" />
                    <Text className="mt-2 text-center font-beVietnamProBold text-text">
                      Chưa nhận diện được món ăn
                    </Text>
                    <Text className="mt-1 text-center font-beVietnamPro text-sm text-gray-500">
                      Hãy thử ảnh rõ hơn, đủ sáng và nhìn thấy khẩu phần.
                    </Text>
                  </View>
                )}
              </ScrollView>

              <Text className="text-center text-xs leading-5 text-gray-500">{AIResponse.note}</Text>

              {shouldReturnToAddFood ? (
                <View className="gap-3">
                  <TouchableOpacity
                    onPress={addScanResultToMeal}
                    disabled={AIResponse.foods.length === 0}
                    className={`h-12 items-center justify-center rounded-2xl px-6 ${
                      AIResponse.foods.length > 0 ? 'bg-[#88B04B]' : 'bg-gray-300'
                    }`}>
                    <Text className="font-beVietnamPro text-white">Thêm món ăn này</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={closeBottomSheet}
                    className="h-12 items-center justify-center rounded-2xl bg-gray-100 px-6">
                    <Text className="font-beVietnamPro text-gray-600">Quét lại</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={closeBottomSheet}
                  className="h-12 items-center justify-center rounded-2xl bg-[#88B04B] px-6">
                  <Text className="font-beVietnamPro text-white">Xong</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null}
        </BottomSheetView>
      </BottomSheetModal>
    </View>
  );
};

export default ScanScreen;
