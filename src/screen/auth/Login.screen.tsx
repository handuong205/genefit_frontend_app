import { RootStackParamList } from '@/navigation/Navigations';
import { GoogleLoginService, LoginService } from '@/services/auth/login.service';
import { COLORS } from '@/theme/colors.theme';
import { completeAuthentication } from './services/completeAuthentication';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';

WebBrowser.maybeCompleteAuthSession();

interface LoginFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  secureTextEntry?: boolean;
  rightAction?: React.ReactNode;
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

const LoginField = ({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  secureTextEntry,
  rightAction,
}: LoginFieldProps) => {
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-2 px-1">
        <MaterialCommunityIcons name={icon} size={19} color={COLORS.textSecondary} />
        <Text className="font-beVietnamProMedium text-sm text-textSecondary">{label}</Text>
      </View>

      <View className="flex-row items-center rounded-[22px] border border-[#DDE8C9] bg-white px-4">
        <TextInput
          className="min-h-[56px] flex-1 font-beVietnamPro text-base text-text"
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor="#9AA28F"
          secureTextEntry={secureTextEntry}
          autoCapitalize="none"
        />
        {rightAction}
      </View>
    </View>
  );
};

const LoginScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    if (response?.type !== 'success') {
      return;
    }

    const idToken = response.authentication?.idToken;

    if (!idToken) {
      return;
    }

    GoogleLoginService(idToken);
  }, [response]);

  const handleLogin = async () => {
    if (!userName.trim() || !password) {
      setErrorMessage('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }

    try {
      setIsLoggingIn(true);
      setErrorMessage(undefined);
      const response = await LoginService({ username: userName.trim(), password });

      if (response) {
        await completeAuthentication(response);
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrorMessage('Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setIsLoggingIn(false);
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
          <View className="flex-1 justify-center py-8">
            <View className="mb-8">
              <View className="h-16 w-16 items-center justify-center rounded-[24px] bg-primary">
                <Text className="font-plusJakartaBold text-3xl text-surface">G</Text>
              </View>
              <Text className="mt-6 font-plusJakartaBold text-[36px]  text-text">Đăng nhập</Text>
              <Text className="mt-3 max-w-[320px] font-beVietnamPro text-base leading-6 text-textSecondary">
                Theo dõi bữa ăn, năng lượng và thói quen sức khỏe của bạn trong GeneFit.
              </Text>
            </View>

            <View className="rounded-[32px] bg-[#F9FBF2] p-4" style={panelShadowStyle}>
              <View className="gap-4">
                <LoginField
                  label="Tên đăng nhập hoặc email"
                  value={userName}
                  onChangeText={(value) => {
                    setUserName(value);
                    setErrorMessage(undefined);
                  }}
                  placeholder="Tên tài khoản hoặc email"
                  icon="account-outline"
                />

                <LoginField
                  label="Mật khẩu"
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    setErrorMessage(undefined);
                  }}
                  placeholder="Mật khẩu"
                  icon="lock-outline"
                  secureTextEntry={!showPassword}
                  rightAction={
                    <Pressable onPress={() => setShowPassword((current) => !current)}>
                      <MaterialCommunityIcons
                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                        size={22}
                        color="#9AA28F"
                      />
                    </Pressable>
                  }
                />
              </View>

              {errorMessage ? (
                <View className="mt-4 flex-row items-center rounded-[20px] bg-[#FFF0EA] px-4 py-3">
                  <MaterialCommunityIcons name="alert-circle-outline" size={21} color="#C64D42" />
                  <Text className="ml-2 flex-1 font-beVietnamPro text-sm leading-5 text-[#C64D42]">
                    {errorMessage}
                  </Text>
                </View>
              ) : null}

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quên mật khẩu"
                onPress={() => navigation.navigate('ForgotPassword')}
                className="mt-4 self-end">
                <Text className="font-beVietnamProMedium text-primary">Quên mật khẩu?</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đăng nhập"
                className={`mt-6 h-14 items-center justify-center rounded-[24px] ${
                  isLoggingIn ? 'bg-[#B8CAA0]' : 'bg-primary'
                }`}
                disabled={isLoggingIn}
                onPress={handleLogin}
                style={({ pressed }) => [
                  !isLoggingIn ? buttonShadowStyle : null,
                  {
                    transform: [{ scale: pressed && !isLoggingIn ? 0.98 : 1 }],
                  },
                ]}>
                {isLoggingIn ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text className="font-plusJakartaBold text-base text-surface">Đăng nhập</Text>
                )}
              </Pressable>
            </View>

            <View className="my-6 flex-row items-center px-4">
              <View className="h-[1px] flex-1 bg-primary/25" />
              <Text className="mx-4 font-beVietnamPro text-sm text-textSecondary">
                Hoặc tiếp tục với
              </Text>
              <View className="h-[1px] flex-1 bg-primary/25" />
            </View>

            <Pressable
              className="h-14 flex-row items-center justify-center gap-2 rounded-[24px] border border-[#DDE8C9] bg-white active:opacity-75"
              disabled={!request}
              onPress={() => promptAsync()}>
              <MaterialCommunityIcons name="google" size={23} color="#2E3228" />
              <Text className="font-beVietnamProBold text-base text-text">Google</Text>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('GuestLogin')}
              className="mt-3 h-14 flex-row items-center justify-center gap-2 rounded-[24px] bg-[#DDE6C8] active:opacity-75">
              <MaterialCommunityIcons name="leaf" size={21} color={COLORS.primary} />
              <Text className="font-beVietnamProBold text-base text-text">
                Dùng thử không cần tài khoản
              </Text>
            </Pressable>

            <View className="mt-7 flex-row items-center justify-center gap-1">
              <Text className="font-beVietnamProMedium text-textSecondary">Chưa có tài khoản?</Text>
              <Pressable onPress={() => navigation.navigate('Register')}>
                <Text className="font-beVietnamProBold text-primary">Đăng ký</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

export default LoginScreen;
