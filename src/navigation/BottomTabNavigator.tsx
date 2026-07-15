import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AddFoodModal, { type AddFoodModalHandle } from '@/components/home/AddFoodModal';
import { RootStackParamList } from '@/navigation/Navigations';
import HomeScreen from '@/screen/home/Home.screen';
import PlanScreen from '@/screen/plan/Plan.screen';
import ProfileScreen from '@/screen/profile/Profile.screen';
import ProgressScreen from '@/screen/progess/Progress.screen';
import { COLORS } from '@/theme/colors.theme';

export type BottomTabParamList = {
  home: { scrollY: Animated.Value } | undefined;
  plan: undefined;
  progress: undefined;
  profile: undefined;
};

type TabRouteName = keyof BottomTabParamList;

type NavItem = {
  routeName: TabRouteName;
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
};

type GlassTabBarProps = BottomTabBarProps & {
  onOpenAddFood: () => void;
};

const TAB_ITEMS: NavItem[] = [
  {
    routeName: 'home',
    label: 'Trang chủ',
    icon: 'home',
  },
  {
    routeName: 'plan',
    label: 'Tiến trình',
    icon: 'calendar',
  },
  {
    routeName: 'progress',
    label: 'Theo dõi',
    icon: 'weight-lifter',
  },
  {
    routeName: 'profile',
    label: 'Hồ sơ',
    icon: 'account',
  },
];

const Tab = createBottomTabNavigator<BottomTabParamList>();

const pillShadowStyle = {
  shadowColor: COLORS.primary,
  shadowOffset: { width: 0, height: 18 },
  shadowOpacity: 0.14,
  shadowRadius: 28,
  elevation: 8,
};

const tabActiveShadowStyle = {
  shadowColor: COLORS.primary,
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.14,
  shadowRadius: 18,
  elevation: 4,
};

const fabShadowStyle = {
  shadowColor: COLORS.primary,
  shadowOffset: { width: 0, height: 16 },
  shadowOpacity: 0.3,
  shadowRadius: 22,
  elevation: 10,
};

const withSwipeToHome = (WrappedComponent: React.ComponentType<any>) => {
  return (props: any) => {
    const navigation = useNavigation<NavigationProp<RootStackParamList>>();

    const swipeRightGesture = Gesture.Pan()
      .activeOffsetX([0, 70])
      .failOffsetY([-20, 20])
      .runOnJS(true)
      .onEnd((event) => {
        if (event.translationX > 60) {
          navigation.navigate('MainTabs', { screen: 'home' } as any);
        }
      });

    return (
      <GestureDetector gesture={swipeRightGesture}>
        <View className="flex-1">
          <WrappedComponent {...props} />
        </View>
      </GestureDetector>
    );
  };
};

const GlassTabBar = ({ state, descriptors, navigation, onOpenAddFood }: GlassTabBarProps) => {
  const insets = useSafeAreaInsets();
  const activeRouteName = state.routes[state.index]?.name as TabRouteName;

  const handlePress = (routeName: TabRouteName, routeKey?: string, isFocused = false) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: routeKey,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(routeName as never);
    }
  };

  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-0 left-0 right-0 px-[18px] pt-[10px]"
      style={{
        paddingBottom: Math.max(insets.bottom, 14),
      }}>
      <View className="flex-row items-center gap-[14px]">
        <View
          className="h-[72px] flex-1 rounded-full border border-[rgba(255,255,255,0.74)] bg-[rgba(255,255,255,0.42)] p-[2px]"
          style={pillShadowStyle}>
          <View className="flex-1 flex-row items-center justify-between rounded-full bg-[rgba(255,255,255,0.76)] px-2">
            {TAB_ITEMS.map((item) => {
              const route = state.routes.find(
                (currentRoute) => currentRoute.name === item.routeName
              );
              const options = route ? descriptors[route.key]?.options : undefined;
              const isFocused = activeRouteName === item.routeName;
              const accessibilityLabel = options?.tabBarAccessibilityLabel ?? item.label;

              return (
                <Pressable
                  key={item.routeName}
                  accessibilityRole="button"
                  accessibilityState={isFocused ? { selected: true } : {}}
                  accessibilityLabel={accessibilityLabel}
                  onPress={() => handlePress(item.routeName, route?.key, isFocused)}
                  className={`h-[58px] min-w-[54px] items-center justify-center rounded-full ${
                    isFocused
                      ? 'min-w-[120px] flex-row gap-[3px] bg-primary/10 px-[10px]'
                      : 'px-[10px]'
                  }`}
                  style={({ pressed }) => [
                    isFocused ? tabActiveShadowStyle : null,
                    {
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                    },
                  ]}>
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={24}
                    color={isFocused ? COLORS.primary : '#ccc'}
                  />

                  {isFocused ? (
                    <Text
                      className="font-plusJakartaSans text-[14px] text-primary"
                      style={{ includeFontPadding: false }}>
                      {item.label}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mở thêm món ăn"
          onPress={onOpenAddFood}
          className="h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full border-[1.5px] border-[rgba(255,255,255,0.7)] bg-primary/95"
          style={({ pressed }) => [
            fabShadowStyle,
            {
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}>
          <MaterialCommunityIcons name="plus" size={32} color="#FFF" />
        </Pressable>
      </View>
    </View>
  );
};

const BottomTabs = ({ route }: any) => {
  const scrollY = route.params?.scrollY;
  const addFoodModalRef = useRef<AddFoodModalHandle>(null);

  const openAddFoodModal = () => {
    addFoodModalRef.current?.present('SNACK');
  };

  return (
    <>
      <Tab.Navigator
        tabBar={(props) => <GlassTabBar {...props} onOpenAddFood={openAddFoodModal} />}
        screenOptions={{
          headerShown: false,
          animation: 'shift',
        }}>
        <Tab.Screen
          name="home"
          component={HomeScreen}
          options={{ title: 'Trang chủ' }}
          initialParams={{ scrollY }}
        />
        <Tab.Screen
          name="plan"
          component={withSwipeToHome(PlanScreen)}
          options={{ title: 'Tiến trình' }}
        />
        <Tab.Screen
          name="progress"
          component={withSwipeToHome(ProgressScreen)}
          options={{ title: 'Theo dõi' }}
        />
        <Tab.Screen
          name="profile"
          component={withSwipeToHome(ProfileScreen)}
          options={{ title: 'Hồ sơ' }}
        />
      </Tab.Navigator>

      <AddFoodModal ref={addFoodModalRef} />
    </>
  );
};

export default BottomTabs;
