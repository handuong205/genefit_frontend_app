import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import type { ReactNode } from 'react';
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { RootStackParamList } from '@/navigation/Navigations';
import { COLORS } from '@/theme/colors.theme';
import { resetPasswordService } from './services/changePassword.service';
import { otpForgotPasswordService } from './services/otpRequest.service';

type ForgotStep = 'email' | 'otp' | 'password';

interface AuthFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address';
  rightAction?: ReactNode;
}

const OTP_LENGTH = 6;
const createEmptyOtpDigits = () => Array<string>(OTP_LENGTH).fill('');
const isValidEmail = (email: string) => /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);

const panelShadowStyle = {
  shadowColor: '#6D8447',
  shadowOffset: { width: 0, height: 18 },
  shadowOpacity: 0.12,
  shadowRadius: 24,
  elevation: 5,
};

const buttonShadowStyle = {
  shadowColor: COLORS.primary,
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.22,
  shadowRadius: 18,
  elevation: 5,
};

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }

  return 'Có lỗi xảy ra, vui lòng thử lại.';
};

const AuthField = ({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  secureTextEntry,
  keyboardType = 'default',
  rightAction,
}: AuthFieldProps) => (
  <View className="gap-2">
    <View className="flex-row items-center gap-2 px-1">
      <MaterialCommunityIcons name={icon} size={19} color={COLORS.textSecondary} />
      <Text className="font-beVietnamProMedium text-sm text-textSecondary">{label}</Text>
    </View>

    <View
      className={`flex-row items-center rounded-[22px] border bg-white px-4 ${
        error ? 'border-[#E46F61]' : 'border-[#DDE8C9]'
      }`}>
      <TextInput
        className="min-h-[56px] flex-1 font-beVietnamPro text-base text-text"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9AA28F"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
      />
      {rightAction}
    </View>

    {error ? <Text className="px-1 font-beVietnamPro text-xs text-[#C64D42]">{error}</Text> : null}
  </View>
);

const ForgotPasswordScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [step, setStep] = useState<ForgotStep>('email');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [otpDigits, setOtpDigits] = useState<string[]>(createEmptyOtpDigits);
  const [otpError, setOtpError] = useState<string>();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const otpInputRefs = useRef<(TextInput | null)[]>([]);

  const otpCode = useMemo(() => otpDigits.join(''), [otpDigits]);
  const currentStepIndex = step === 'email' ? 0 : step === 'otp' ? 1 : 2;
  const isBusy = isSendingOtp || isResetting;

  const handleSendOtp = async () => {
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setEmailError('Email không được để trống');
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      setEmailError('Email sai định dạng, ví dụ abc@gmail.com');
      return;
    }

    try {
      setIsSendingOtp(true);
      setEmailError(undefined);
      await otpForgotPasswordService(normalizedEmail);
      setEmail(normalizedEmail);
      setOtpDigits(createEmptyOtpDigits());
      setOtpError(undefined);
      setStep('otp');
    } catch (error) {
      Alert.alert('Không thể gửi OTP', getErrorMessage(error));
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleOtpDigitChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, '').split('');
    const nextDigits = [...otpDigits];

    if (digits.length > 1) {
      digits.slice(0, OTP_LENGTH).forEach((digit, digitIndex) => {
        nextDigits[digitIndex] = digit;
      });
      setOtpDigits(nextDigits);
      otpInputRefs.current[Math.min(digits.length, OTP_LENGTH) - 1]?.focus();
      setOtpError(undefined);
      return;
    }

    nextDigits[index] = digits[0] ?? '';
    setOtpDigits(nextDigits);
    setOtpError(undefined);

    if (digits[0] && index < OTP_LENGTH - 1) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleConfirmOtp = () => {
    if (!/^[0-9]{6}$/.test(otpCode)) {
      setOtpError('OTP phải gồm 6 chữ số');
      return;
    }

    setOtpError(undefined);
    setStep('password');
  };

  const validatePassword = () => {
    let isValid = true;

    if (!newPassword) {
      setPasswordError('Mật khẩu mới không được để trống');
      isValid = false;
    } else if (newPassword.length < 8) {
      setPasswordError('Mật khẩu mới phải có ít nhất 8 ký tự');
      isValid = false;
    } else {
      setPasswordError(undefined);
    }

    if (!confirmPassword) {
      setConfirmPasswordError('Vui lòng xác nhận mật khẩu mới');
      isValid = false;
    } else if (confirmPassword !== newPassword) {
      setConfirmPasswordError('Mật khẩu xác nhận không khớp');
      isValid = false;
    } else {
      setConfirmPasswordError(undefined);
    }

    return isValid;
  };

  const handleResetPassword = async () => {
    if (!validatePassword()) return;

    try {
      setIsResetting(true);
      await resetPasswordService(email, otpCode, newPassword);
      Alert.alert('Đổi mật khẩu thành công', 'Bạn có thể đăng nhập bằng mật khẩu mới.', [
        { text: 'Đăng nhập', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (error) {
      Alert.alert('Không thể đổi mật khẩu', getErrorMessage(error));
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView className="flex-1 bg-background">
        <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 22, paddingBottom: 28 }}>
          <View className="flex-1 justify-center py-3">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quay lại đăng nhập"
              onPress={() => navigation.goBack()}
              className="mb-7 h-11 w-11 items-center justify-center rounded-[18px] bg-white"
              style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.primary} />
            </Pressable>

            <View className="mb-8">
              <View className="h-16 w-16 items-center justify-center rounded-[24px] bg-primary">
                <MaterialCommunityIcons name="lock-reset" size={34} color="#FFF" />
              </View>
              <Text className="mt-5 font-plusJakartaBold text-[34px] text-text">Quên mật khẩu</Text>
              <Text className="mt-3 max-w-[340px] font-beVietnamPro text-base leading-6 text-textSecondary">
                {step === 'email'
                  ? 'Nhập email tài khoản để nhận mã OTP khôi phục.'
                  : step === 'otp'
                    ? `Nhập mã OTP đã gửi đến ${email}.`
                    : 'Tạo mật khẩu mới và xác nhận lại để hoàn tất.'}
              </Text>
            </View>

            <View className="mb-6 flex-row gap-3">
              {[0, 1, 2].map((index) => (
                <View
                  key={index}
                  className={`h-2 flex-1 rounded-full ${
                    index <= currentStepIndex ? 'bg-primary' : 'bg-white'
                  }`}
                />
              ))}
            </View>

            <View className="rounded-[32px] bg-[#F9FBF2] p-4" style={panelShadowStyle}>
              {step === 'email' ? (
                <View className="gap-4">
                  <AuthField
                    label="Email"
                    value={email}
                    onChangeText={(value) => {
                      setEmail(value);
                      setEmailError(undefined);
                    }}
                    placeholder="abc@gmail.com"
                    icon="email-outline"
                    keyboardType="email-address"
                    error={emailError}
                  />

                  <PrimaryButton
                    label="Gửi OTP"
                    loading={isSendingOtp}
                    disabled={isBusy}
                    onPress={handleSendOtp}
                  />
                </View>
              ) : null}

              {step === 'otp' ? (
                <View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Sửa email"
                    onPress={() => setStep('email')}
                    className="mb-5 flex-row items-center gap-2">
                    <MaterialCommunityIcons name="arrow-left" size={18} color={COLORS.primary} />
                    <Text className="font-beVietnamProMedium text-primary">Sửa email</Text>
                  </Pressable>

                  <View className="mb-5 rounded-[24px] bg-[#E7F0D4] px-4 py-4">
                    <Text className="font-beVietnamPro text-sm leading-5 text-textSecondary">
                      OTP đã được gửi đến{' '}
                      <Text className="font-beVietnamProBold text-primary">{email}</Text>
                    </Text>
                  </View>

                  <View className="flex-row gap-2">
                    {otpDigits.map((digit, index) => (
                      <TextInput
                        key={index}
                        ref={(element) => {
                          otpInputRefs.current[index] = element;
                        }}
                        className={`h-14 flex-1 rounded-[18px] border bg-white text-center font-plusJakartaBold text-xl text-text ${
                          otpError ? 'border-[#E46F61]' : 'border-[#DDE8C9]'
                        }`}
                        value={digit}
                        onChangeText={(value) => handleOtpDigitChange(index, value)}
                        keyboardType="number-pad"
                        maxLength={index === 0 ? OTP_LENGTH : 1}
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        textContentType={index === 0 ? 'oneTimeCode' : 'none'}
                      />
                    ))}
                  </View>

                  {otpError ? (
                    <Text className="mt-2 font-beVietnamPro text-xs text-[#C64D42]">
                      {otpError}
                    </Text>
                  ) : null}

                  <PrimaryButton
                    label="Tiếp tục"
                    disabled={isBusy}
                    onPress={handleConfirmOtp}
                    className="mt-7"
                  />
                </View>
              ) : null}

              {step === 'password' ? (
                <View className="gap-4">
                  <AuthField
                    label="Mật khẩu mới"
                    value={newPassword}
                    onChangeText={(value) => {
                      setNewPassword(value);
                      setPasswordError(undefined);
                      setConfirmPasswordError(undefined);
                    }}
                    placeholder="Tối thiểu 8 ký tự"
                    icon="lock-outline"
                    secureTextEntry={!showNewPassword}
                    error={passwordError}
                    rightAction={
                      <Pressable onPress={() => setShowNewPassword((current) => !current)}>
                        <MaterialCommunityIcons
                          name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={21}
                          color="#9AA28F"
                        />
                      </Pressable>
                    }
                  />

                  <AuthField
                    label="Xác nhận mật khẩu mới"
                    value={confirmPassword}
                    onChangeText={(value) => {
                      setConfirmPassword(value);
                      setConfirmPasswordError(undefined);
                    }}
                    placeholder="Nhập lại mật khẩu mới"
                    icon="lock-check-outline"
                    secureTextEntry={!showConfirmPassword}
                    error={confirmPasswordError}
                    rightAction={
                      <Pressable onPress={() => setShowConfirmPassword((current) => !current)}>
                        <MaterialCommunityIcons
                          name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={21}
                          color="#9AA28F"
                        />
                      </Pressable>
                    }
                  />

                  <PrimaryButton
                    label="Đổi mật khẩu"
                    loading={isResetting}
                    disabled={isBusy}
                    onPress={handleResetPassword}
                  />
                </View>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

const PrimaryButton = ({
  label,
  loading,
  disabled,
  onPress,
  className = 'mt-3',
}: {
  label: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  className?: string;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={label}
    disabled={disabled}
    onPress={onPress}
    className={`${className} h-14 items-center justify-center rounded-[24px] ${
      loading ? 'bg-[#B8CAA0]' : 'bg-primary'
    }`}
    style={({ pressed }) => [
      !loading ? buttonShadowStyle : null,
      { transform: [{ scale: pressed && !disabled ? 0.98 : 1 }] },
    ]}>
    {loading ? (
      <ActivityIndicator color="#FFF" />
    ) : (
      <Text className="font-plusJakartaBold text-base text-surface">{label}</Text>
    )}
  </Pressable>
);

export default ForgotPasswordScreen;
