import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import type { ReactNode } from 'react';
import { useState } from 'react';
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
import { changePasswordService } from './services/changePassword.service';

interface PasswordFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  error?: string;
  secureTextEntry?: boolean;
  rightAction?: ReactNode;
}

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

const PasswordField = ({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  secureTextEntry,
  rightAction,
}: PasswordFieldProps) => (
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
        autoCapitalize="none"
      />
      {rightAction}
    </View>

    {error ? <Text className="px-1 font-beVietnamPro text-xs text-[#C64D42]">{error}</Text> : null}
  </View>
);

const ChangePasswordScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [oldPasswordError, setOldPasswordError] = useState<string>();
  const [newPasswordError, setNewPasswordError] = useState<string>();
  const [confirmPasswordError, setConfirmPasswordError] = useState<string>();
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isChanging, setIsChanging] = useState(false);

  const validate = () => {
    let isValid = true;

    if (!oldPassword) {
      setOldPasswordError('Mật khẩu hiện tại không được để trống');
      isValid = false;
    } else {
      setOldPasswordError(undefined);
    }

    if (!newPassword) {
      setNewPasswordError('Mật khẩu mới không được để trống');
      isValid = false;
    } else if (newPassword.length < 8) {
      setNewPasswordError('Mật khẩu mới phải có ít nhất 8 ký tự');
      isValid = false;
    } else if (newPassword === oldPassword) {
      setNewPasswordError('Mật khẩu mới cần khác mật khẩu hiện tại');
      isValid = false;
    } else {
      setNewPasswordError(undefined);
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

  const handleChangePassword = async () => {
    if (!validate()) return;

    try {
      setIsChanging(true);
      await changePasswordService(oldPassword, newPassword);
      Alert.alert('Đổi mật khẩu thành công', 'Mật khẩu mới đã được cập nhật.', [
        { text: 'Xong', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Không thể đổi mật khẩu', getErrorMessage(error));
    } finally {
      setIsChanging(false);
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
              accessibilityLabel="Quay lại"
              onPress={() => navigation.goBack()}
              className="mb-7 h-11 w-11 items-center justify-center rounded-[18px] bg-white"
              style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}>
              <MaterialCommunityIcons name="arrow-left" size={22} color={COLORS.primary} />
            </Pressable>

            <View className="mb-8">
              <View className="h-16 w-16 items-center justify-center rounded-[24px] bg-primary">
                <MaterialCommunityIcons name="shield-key-outline" size={32} color="#FFF" />
              </View>
              <Text className="mt-5 font-plusJakartaBold text-[34px] text-text">Đổi mật khẩu</Text>
              <Text className="mt-3 max-w-[340px] font-beVietnamPro text-base leading-6 text-textSecondary">
                Cập nhật mật khẩu đăng nhập và xác nhận lại để tránh nhập nhầm.
              </Text>
            </View>

            <View className="rounded-[32px] bg-[#F9FBF2] p-4" style={panelShadowStyle}>
              <View className="gap-4">
                <PasswordField
                  label="Mật khẩu hiện tại"
                  value={oldPassword}
                  onChangeText={(value) => {
                    setOldPassword(value);
                    setOldPasswordError(undefined);
                  }}
                  placeholder="Nhập mật khẩu hiện tại"
                  icon="lock-outline"
                  secureTextEntry={!showOldPassword}
                  error={oldPasswordError}
                  rightAction={
                    <Pressable onPress={() => setShowOldPassword((current) => !current)}>
                      <MaterialCommunityIcons
                        name={showOldPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={21}
                        color="#9AA28F"
                      />
                    </Pressable>
                  }
                />

                <PasswordField
                  label="Mật khẩu mới"
                  value={newPassword}
                  onChangeText={(value) => {
                    setNewPassword(value);
                    setNewPasswordError(undefined);
                    setConfirmPasswordError(undefined);
                  }}
                  placeholder="Tối thiểu 8 ký tự"
                  icon="lock-plus-outline"
                  secureTextEntry={!showNewPassword}
                  error={newPasswordError}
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

                <PasswordField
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

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Đổi mật khẩu"
                  disabled={isChanging}
                  onPress={handleChangePassword}
                  className={`mt-3 h-14 items-center justify-center rounded-[24px] ${
                    isChanging ? 'bg-[#B8CAA0]' : 'bg-primary'
                  }`}
                  style={({ pressed }) => [
                    !isChanging ? buttonShadowStyle : null,
                    { transform: [{ scale: pressed && !isChanging ? 0.98 : 1 }] },
                  ]}>
                  {isChanging ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text className="font-plusJakartaBold text-base text-surface">
                      Đổi mật khẩu
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default ChangePasswordScreen;
