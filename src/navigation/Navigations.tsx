import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabs from '@/navigation/BottomTabNavigator';
import Header from '@/components/layouts/header/Header.main';
import { ActivityIndicator, Animated, View } from 'react-native';
import { useRef } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import LoginScreen from '@/screen/auth/Login.screen';
import RegisterScreen from '@/screen/auth/Register.screen';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import ScanScreen from '@/screen/scan/ScanScreen';
import AIChatBoxScreen from '@/screen/AI/AIChatBox.screen';
import ReminderScreen from '@/screen/reminder/Reminder.screen';
import FirstProfileScreen from '@/screen/profile/FirstProfile.screen';
import GuestLoginScreen from '@/screen/auth/GuestLogin.screen';
import UpgradeGuestScreen from '@/screen/auth/UpgradeGuest.screen';
import SubcriptionScreen from '@/screen/subscription/Subcription.screen';
import ForgotPasswordScreen from '@/screen/auth/ForgotPassword.screen';
import ChangePasswordScreen from '@/screen/auth/ChangePassword.screen';
// import HomeScreen from '@/screen/home/Home.screen';

export type RootStackParamList = {
  MainTabs: { scrollY: Animated.Value } | undefined;
  Login: undefined;
  Register: undefined;
  Scan: { returnToAddFood?: boolean } | undefined;
  AIChatScreen: undefined;
  home: undefined;
  Progress: undefined;
  Reminder: undefined;
  FirstProfile: undefined;
  GuestLogin: undefined;
  UpgradeGuest: undefined;
  ForgotPassword: undefined;
  ChangePassword: undefined;
  Subcription: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const Navigations = () => {
  const { user, isInitialized, needsOnboarding } = useAuthStore();
  const scrollY = useRef(new Animated.Value(0)).current;
  if (!isInitialized) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#D4A373" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={({ route }: any) => ({
        headerTransparent: true,
        // Lấy scrollY từ params của màn hình hiện tại
        header: () => <Header />,
      })}>
      {user ? (
        <Stack.Group>
          {needsOnboarding ? (
            <Stack.Screen
              name="FirstProfile"
              component={FirstProfileScreen}
              options={{ headerShown: false, gestureEnabled: false }}
            />
          ) : (
            <>
              <Stack.Screen
                name="MainTabs"
                component={BottomTabs}
                initialParams={{ scrollY }}
                options={({ route }) => {
                  const routeName = getFocusedRouteNameFromRoute(route) ?? 'home';

                  return {
                    headerTransparent: true,
                    // Ẩn header ở profile
                    header:
                      routeName === 'profile' ||
                      routeName === 'home' ||
                      routeName === 'plan' ||
                      routeName === 'progress'
                        ? () => null
                        : () => <Header />,
                  };
                }}
              />

              <Stack.Screen name="Scan" component={ScanScreen} options={{ headerShown: false }} />
              <Stack.Screen
                name="AIChatScreen"
                component={AIChatBoxScreen}
                options={{ headerShown: false, animation: 'slide_from_right' }}
              />
              <Stack.Screen
                name="Reminder"
                component={ReminderScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="UpgradeGuest"
                component={UpgradeGuestScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="Subcription"
                component={SubcriptionScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen
                name="ChangePassword"
                component={ChangePasswordScreen}
                options={{ headerShown: false, animation: 'slide_from_right' }}
              />
            </>
          )}
        </Stack.Group>
      ) : (
        <Stack.Group screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ animation: 'slide_from_right' }}
          />
          <Stack.Screen name="GuestLogin" component={GuestLoginScreen} />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ animation: 'slide_from_right' }}
          />
        </Stack.Group>
      )}
    </Stack.Navigator>
  );
};

export default Navigations;
