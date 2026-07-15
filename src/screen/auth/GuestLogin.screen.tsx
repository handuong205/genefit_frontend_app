import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StatusBar, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '@/navigation/Navigations';
import { COLORS } from '@/theme/colors.theme';
import { completeAuthentication } from './services/completeAuthentication';
import { getOrCreateDeviceId, guestLoginService } from './services/guestLogin.service';

const GuestLoginScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [error, setError] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startGuestSession = useCallback(async () => {
    setError(undefined);
    setIsSubmitting(true);

    try {
      const deviceId = await getOrCreateDeviceId();
      const auth = await guestLoginService(deviceId);
      await completeAuthentication(auth);
    } catch (requestError) {
      setError(
        typeof requestError === 'object' && requestError && 'message' in requestError
          ? String(requestError.message)
          : 'Chưa thể bắt đầu phiên khách.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  useEffect(() => {
    void startGuestSession();
  }, [startGuestSession]);

  return (
    <SafeAreaView className="flex-1 bg-[#EEF1E2] px-6">
      <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quay lại đăng nhập"
        onPress={() => navigation.goBack()}
        className="mt-3 h-11 w-11 items-center justify-center rounded-full bg-white">
        <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
      </Pressable>

      <View className="flex-1 justify-center pb-16">
        <View className="h-16 w-16 items-center justify-center rounded-[24px] bg-primary">
          <MaterialCommunityIcons name="leaf" size={28} color="#FFF" />
        </View>

        <Text className="mt-7 font-plusJakartaBold text-[31px] leading-[38px] text-text">
          Không cần tài khoản.{"\n"}Vẫn là Genifit của bạn.
        </Text>
        <Text className="mt-4 font-beVietnamPro text-base leading-6 text-textSecondary">
          Genifit dùng mã thiết bị được bảo vệ an toàn để đưa bạn trở lại đúng hồ sơ guest.
        </Text>

        <View
          className="mt-9 rounded-[32px] bg-[#DDE5C8] p-[5px]"
          style={{
            shadowColor: '#758451',
            shadowOffset: { width: 0, height: 18 },
            shadowOpacity: 0.1,
            shadowRadius: 28,
            elevation: 4,
          }}>
          <View className="items-center rounded-[27px] bg-[#F9FAF4] px-6 py-8">
            {error ? (
              <>
                <View className="h-12 w-12 items-center justify-center rounded-[18px] bg-[#FCE9E3]">
                  <MaterialCommunityIcons name="cloud-alert-outline" size={25} color="#A64E43" />
                </View>
                <Text className="mt-4 text-center font-beVietnamPro text-sm leading-5 text-[#A64E43]">
                  {error}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={isSubmitting}
                  onPress={startGuestSession}
                  className="mt-5 flex-row items-center rounded-full bg-primary py-2 pl-5 pr-2">
                  <Text className="font-beVietnamProBold text-white">Thử lại</Text>
                  <View className="ml-4 h-9 w-9 items-center justify-center rounded-full bg-white/20">
                    {isSubmitting ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <MaterialCommunityIcons name="refresh" size={18} color="#FFF" />
                    )}
                  </View>
                </Pressable>
              </>
            ) : (
              <>
                <ActivityIndicator color={COLORS.primary} />
                <Text className="mt-4 font-beVietnamProMedium text-sm text-textSecondary">
                  Đang khôi phục không gian của bạn...
                </Text>
              </>
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default GuestLoginScreen;
