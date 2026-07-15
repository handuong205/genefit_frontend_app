import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '@/navigation/Navigations';
import { COLORS } from '@/theme/colors.theme';
import { completeAuthentication } from './services/completeAuthentication';
import { guestRegisterAccountService } from './services/guestRegister.service';
import { otpRequestService } from './services/otpRequest.service';

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const UpgradeGuestScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [email, setEmail] = useState('');
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const requestOtp = async () => {
    if (!isEmail(email.trim())) {
      setError('Email chưa đúng định dạng.');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu cần ít nhất 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp.');
      return;
    }
    try {
      setBusy(true);
      setError(undefined);
      await otpRequestService(email.trim());
      setOtpSent(true);
    } catch (requestError) {
      setError(
        typeof requestError === 'object' && requestError && 'message' in requestError
          ? String(requestError.message)
          : 'Chưa thể gửi OTP.'
      );
    } finally {
      setBusy(false);
    }
  };

  const upgrade = async () => {
    if (!userName.trim()) {
      setError('Vui long nhap ten dang nhap.');
      return;
    }
    if (!/^\d{6}$/.test(otpCode)) {
      setError('Mã OTP gồm 6 chữ số.');
      return;
    }
    try {
      setBusy(true);
      setError(undefined);
      const auth = await guestRegisterAccountService({
        username: userName.trim(),
        email: email.trim(),
        passwordHash: password,
        otpCode,
      });
      await completeAuthentication(auth, false);
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (requestError) {
      setError(
        typeof requestError === 'object' && requestError && 'message' in requestError
          ? String(requestError.message)
          : 'Chưa thể nâng cấp tài khoản.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#EEF1E2]">
      <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingBottom: 24 }}>
          <View className="flex-row items-center justify-between pt-3">
            <Pressable
              onPress={() => navigation.goBack()}
              className="h-11 w-11 items-center justify-center rounded-full bg-white">
              <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
            </Pressable>
            <Text className="font-beVietnamProMedium text-xs uppercase tracking-[2px] text-textSecondary">
              BẢO VỆ DỮ LIỆU
            </Text>
            <View className="w-11" />
          </View>
          <View className="flex-1 justify-center py-8">
            <Text className="font-beVietnamProMedium text-xs uppercase tracking-[2px] text-primary">
              Từ khách đến thành viên
            </Text>
            <Text className="mt-3 font-plusJakartaBold text-[31px] leading-[38px] text-text">
              Giữ lại hành trình,{'\n'}dùng ở mọi thiết bị.
            </Text>
            <Text className="mt-4 font-beVietnamPro text-base leading-6 text-textSecondary">
              Toàn bộ hồ sơ, bữa ăn và tiến trình hiện tại sẽ được giữ nguyên. Bạn không cần làm lại
              survey.
            </Text>
            <View className="mt-8 rounded-[34px] bg-[#DDE5C8] p-[5px]">
              <View className="gap-4 rounded-[29px] bg-[#F9FAF4] p-5">
                {!otpSent ? (
                  <>
                    <UpgradeField
                      label="Email"
                      value={email}
                      onChangeText={(value) => {
                        setEmail(value);
                        setError(undefined);
                      }}
                      placeholder="ban@email.com"
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                    <UpgradeField
                      label="Mật khẩu mới"
                      value={password}
                      onChangeText={(value) => {
                        setPassword(value);
                        setError(undefined);
                      }}
                      placeholder="Tối thiểu 8 ký tự"
                      secureTextEntry
                    />
                    <UpgradeField
                      label="Xác nhận mật khẩu"
                      value={confirmPassword}
                      onChangeText={(value) => {
                        setConfirmPassword(value);
                        setError(undefined);
                      }}
                      placeholder="Nhập lại mật khẩu"
                      secureTextEntry
                    />
                  </>
                ) : (
                  <>
                    <View className="rounded-[22px] bg-[#E8EFD9] p-4">
                      <Text className="font-beVietnamPro text-sm leading-5 text-textSecondary">
                        Mã xác thực đã được gửi tới{' '}
                        <Text className="font-beVietnamProBold text-text">{email}</Text>
                      </Text>
                    </View>
                    <UpgradeField
                      label="Mã OTP"
                      value={otpCode}
                      onChangeText={(value) => {
                        setOtpCode(value.replace(/\D/g, '').slice(0, 6));
                        setError(undefined);
                      }}
                      placeholder="6 chữ số"
                      keyboardType="default"
                    />
                    <UpgradeField
                      label="username"
                      value={userName}
                      onChangeText={(value) => {
                        setUserName(value);
                        setError(undefined);
                      }}
                      placeholder="username"
                      keyboardType="default"
                    />
                    <Pressable onPress={() => setOtpSent(false)}>
                      <Text className="font-beVietnamProBold text-sm text-primary">
                        Sửa email hoặc mật khẩu
                      </Text>
                    </Pressable>
                  </>
                )}
                {error ? (
                  <View className="flex-row rounded-[18px] bg-[#FCE9E3] p-3">
                    <MaterialCommunityIcons name="alert-circle-outline" size={19} color="#A64E43" />
                    <Text className="ml-2 flex-1 font-beVietnamPro text-xs leading-5 text-[#A64E43]">
                      {error}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
            <View className="mt-5 flex-row items-start">
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={19}
                color={COLORS.primary}
              />
              <Text className="ml-2 flex-1 font-beVietnamPro text-xs leading-5 text-textSecondary">
                Sau khi nâng cấp, email và mật khẩu sẽ là cách đăng nhập mới của bạn.
              </Text>
            </View>
          </View>
          <Pressable
            disabled={busy}
            onPress={otpSent ? upgrade : requestOtp}
            className={`flex-row items-center justify-between rounded-full py-2 pl-6 pr-2 ${busy ? 'bg-[#B6C79C]' : 'bg-primary'}`}
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <Text className="font-plusJakartaBold text-base text-white">
              {otpSent ? 'Nâng cấp tài khoản' : 'Gửi mã xác thực'}
            </Text>
            <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">
              {busy ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <MaterialCommunityIcons name="arrow-right" size={20} color="#FFF" />
              )}
            </View>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const UpgradeField = ({
  label,
  ...props
}: { label: string } & React.ComponentProps<typeof TextInput>) => (
  <View className="gap-2">
    <Text className="px-1 font-beVietnamProMedium text-xs text-textSecondary">{label}</Text>
    <View className="rounded-[23px] bg-[#DDE6C8] p-[2px]">
      <TextInput
        {...props}
        className="min-h-[56px] rounded-[21px] bg-white px-4 font-beVietnamPro text-[15px] text-text"
        placeholderTextColor="#9AA28F"
      />
    </View>
  </View>
);

export default UpgradeGuestScreen;
