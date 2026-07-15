import { COLORS } from '@/theme/colors.theme';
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

import type { RegisterBody } from './models/registerBody.model';
import { otpRequestService } from './services/otpRequest.service';
import { registerAccountService } from './services/registerAccount.service';
import { LoginService } from '@/services/auth/login.service';
import { completeAuthentication } from './services/completeAuthentication';

type RegisterStep = 'account' | 'otp';

interface AccountForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

type AccountField = keyof AccountForm;

interface FieldInputProps {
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

const isValidEmail = (email: string) => /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email);

const FieldInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  secureTextEntry,
  keyboardType = 'default',
  rightAction,
}: FieldInputProps) => {
  return (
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

      {error ? (
        <Text className="px-1 font-beVietnamPro text-xs text-[#C64D42]">{error}</Text>
      ) : null}
    </View>
  );
};

const RegisterScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [step, setStep] = useState<RegisterStep>('account');
  const [accountForm, setAccountForm] = useState<AccountForm>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [pendingAccount, setPendingAccount] = useState<AccountForm | null>(null);
  const [accountErrors, setAccountErrors] = useState<Partial<Record<AccountField, string>>>({});
  const [otpError, setOtpError] = useState<string>();
  const [otpDigits, setOtpDigits] = useState<string[]>(createEmptyOtpDigits);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const otpInputRefs = useRef<(TextInput | null)[]>([]);

  const otpCode = useMemo(() => otpDigits.join(''), [otpDigits]);
  const isBusy = isSendingOtp || isRegistering;

  const updateAccountField = (field: AccountField, value: string) => {
    setAccountForm((current) => ({ ...current, [field]: value }));
    setAccountErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validateAccount = () => {
    const nextErrors: Partial<Record<AccountField, string>> = {};
    const username = accountForm.username.trim();
    const email = accountForm.email.trim();

    if (!username) {
      nextErrors.username = 'Tên tài khoản không được để trống';
    } else if (username.length < 8) {
      nextErrors.username = 'Tên tài khoản phải có ít nhất 8 ký tự';
    }

    if (!email) {
      nextErrors.email = 'Email không được để trống';
    } else if (!isValidEmail(email)) {
      nextErrors.email = 'Email sai định dạng, ví dụ abc@gmail.com';
    }

    if (!accountForm.password) {
      nextErrors.password = 'Mật khẩu không được để trống';
    } else if (accountForm.password.length < 8) {
      nextErrors.password = 'Mật khẩu phải có ít nhất 8 ký tự';
    }

    if (!accountForm.confirmPassword) {
      nextErrors.confirmPassword = 'Vui lòng xác nhận mật khẩu';
    } else if (accountForm.confirmPassword !== accountForm.password) {
      nextErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    setAccountErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleRequestOtp = async () => {
    if (!validateAccount()) return;

    const nextAccount = {
      ...accountForm,
      username: accountForm.username.trim(),
      email: accountForm.email.trim(),
    };

    try {
      setIsSendingOtp(true);
      await otpRequestService(nextAccount.email);
      setPendingAccount(nextAccount);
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

  const handleRegister = async () => {
    if (!pendingAccount) {
      setStep('account');
      return;
    }

    if (!/^[0-9]{6}$/.test(otpCode)) {
      setOtpError('OTP phải gồm 6 chữ số');
      return;
    }

    const registerBody: RegisterBody = {
      username: pendingAccount.username,
      passwordHash: pendingAccount.password,
      email: pendingAccount.email,
      otpCode,
    };

    try {
      setIsRegistering(true);
      await registerAccountService(registerBody);
      const auth = await LoginService({
        username: pendingAccount.username,
        password: pendingAccount.password,
      });

      if (!auth?.accessToken) throw new Error('Không nhận được access token');

      await completeAuthentication(auth, true);
    } catch (error) {
      Alert.alert('Đăng ký thất bại', getErrorMessage(error));
    } finally {
      setIsRegistering(false);
    }
  };

  const handleBackToAccount = () => {
    setStep('account');
    setOtpDigits(createEmptyOtpDigits());
    setOtpError(undefined);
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
              onPress={() => navigation.navigate('Login')}
              className="mb-7 h-11 w-11 items-center justify-center rounded-[18px] bg-white"
              style={({ pressed }) => ({
                transform: [{ scale: pressed ? 0.97 : 1 }],
              })}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.primary} />
            </Pressable>

            <View className="mb-8">
              <View className="h-16 w-16 items-center justify-center rounded-[24px] bg-primary">
                <Text className="font-plusJakartaBold text-3xl text-surface">G</Text>
              </View>
              <Text className="mt-5 font-plusJakartaBold text-[34px] text-text">
                Tạo tài khoản
              </Text>
              <Text className="mt-3 max-w-[330px] font-beVietnamPro text-base leading-6 text-textSecondary">
                {step === 'account'
                  ? 'Nhập thông tin để nhận mã xác thực qua email.'
                  : `Nhập mã OTP đã gửi đến ${pendingAccount?.email ?? 'email của bạn'}.`}
              </Text>
            </View>

            <View className="mb-6 flex-row gap-3">
              <View
                className={`h-2 flex-1 rounded-full ${
                  step === 'account' ? 'bg-primary' : 'bg-primary/40'
                }`}
              />
              <View
                className={`h-2 flex-1 rounded-full ${step === 'otp' ? 'bg-primary' : 'bg-white'}`}
              />
            </View>

            <View className="rounded-[32px] bg-[#F9FBF2] p-4" style={panelShadowStyle}>
              {step === 'account' ? (
                <View className="gap-4">
                  <FieldInput
                    label="Tên tài khoản"
                    value={accountForm.username}
                    onChangeText={(value) => updateAccountField('username', value)}
                    placeholder="Tối thiểu 8 ký tự"
                    icon="account-outline"
                    error={accountErrors.username}
                  />

                  <FieldInput
                    label="Email"
                    value={accountForm.email}
                    onChangeText={(value) => updateAccountField('email', value)}
                    placeholder="abc@gmail.com"
                    icon="email-outline"
                    keyboardType="email-address"
                    error={accountErrors.email}
                  />

                  <FieldInput
                    label="Mật khẩu"
                    value={accountForm.password}
                    onChangeText={(value) => updateAccountField('password', value)}
                    placeholder="Tối thiểu 8 ký tự"
                    icon="lock-outline"
                    secureTextEntry={!showPassword}
                    error={accountErrors.password}
                    rightAction={
                      <Pressable onPress={() => setShowPassword((current) => !current)}>
                        <MaterialCommunityIcons
                          name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={21}
                          color="#9AA28F"
                        />
                      </Pressable>
                    }
                  />

                  <FieldInput
                    label="Xác nhận mật khẩu"
                    value={accountForm.confirmPassword}
                    onChangeText={(value) => updateAccountField('confirmPassword', value)}
                    placeholder="Nhập lại mật khẩu"
                    icon="lock-check-outline"
                    secureTextEntry={!showConfirmPassword}
                    error={accountErrors.confirmPassword}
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

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Nhận OTP"
                    disabled={isBusy}
                    onPress={handleRequestOtp}
                    className={`mt-3 h-14 items-center justify-center rounded-[24px] ${
                      isSendingOtp ? 'bg-[#B8CAA0]' : 'bg-primary'
                    }`}
                    style={({ pressed }) => [
                      !isSendingOtp ? buttonShadowStyle : null,
                      {
                        transform: [{ scale: pressed && !isBusy ? 0.98 : 1 }],
                      },
                    ]}>
                    {isSendingOtp ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <Text className="font-plusJakartaBold text-base text-surface">Nhận OTP</Text>
                    )}
                  </Pressable>
                </View>
              ) : (
                <View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Sửa thông tin tài khoản"
                    onPress={handleBackToAccount}
                    className="mb-5 flex-row items-center gap-2">
                    <MaterialCommunityIcons name="arrow-left" size={18} color={COLORS.primary} />
                    <Text className="font-beVietnamProMedium text-primary">
                      Sửa thông tin tài khoản
                    </Text>
                  </Pressable>

                  <View className="mb-5 rounded-[24px] bg-[#E7F0D4] px-4 py-4">
                    <Text className="font-beVietnamPro text-sm leading-5 text-textSecondary">
                      OTP đã được gửi đến{' '}
                      <Text className="font-beVietnamProBold text-primary">
                        {pendingAccount?.email}
                      </Text>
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

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Đăng ký tài khoản"
                    disabled={isBusy}
                    onPress={handleRegister}
                    className={`mt-7 h-14 items-center justify-center rounded-[24px] ${
                      isRegistering ? 'bg-[#B8CAA0]' : 'bg-primary'
                    }`}
                    style={({ pressed }) => [
                      !isRegistering ? buttonShadowStyle : null,
                      {
                        transform: [{ scale: pressed && !isBusy ? 0.98 : 1 }],
                      },
                    ]}>
                    {isRegistering ? (
                      <ActivityIndicator color="#FFF" />
                    ) : (
                      <Text className="font-plusJakartaBold text-base text-surface">Đăng ký</Text>
                    )}
                  </Pressable>
                </View>
              )}
            </View>

            <View className="mt-7 flex-row items-center justify-center gap-1">
              <Text className="font-beVietnamProMedium text-textSecondary">Đã có tài khoản?</Text>
              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text className="font-beVietnamProBold text-primary">Đăng nhập</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default RegisterScreen;
