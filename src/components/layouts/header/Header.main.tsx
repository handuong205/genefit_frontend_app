import Ionicons from '@expo/vector-icons/Ionicons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { Pressable, Text, View } from 'react-native';

import { RootStackParamList } from '@/navigation/Navigations';
import { COLORS } from '@/theme/colors.theme';

const Header = () => {
  const rootNavigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <View className="flex-row items-center justify-between">
      <View className="min-w-0 flex-1 flex-row items-center">
        <View
          className="h-12 w-12 items-center justify-center rounded-[18px] bg-[#F9FBF2]"
          style={{
            shadowColor: '#6D8447',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.1,
            shadowRadius: 16,
            elevation: 3,
          }}>
          <Ionicons name="leaf-outline" size={23} color={COLORS.primary} />
        </View>

        <View className="ml-3 min-w-0 flex-1">
          <Text className="font-plusJakartaBold text-2xl text-text">GeneFit</Text>
          <Text className="mt-1 font-plusJakartaSans text-xs text-textSecondary">
            Dinh dưỡng thông minh
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mở nhắc nhở"
          onPress={() => rootNavigation.navigate('Reminder')}
          className="h-11 w-11 items-center justify-center rounded-[16px] bg-[#FFF4CC]"
          style={({ pressed }) => ({
            transform: [{ scale: pressed ? 0.97 : 1 }],
          })}>
          <Ionicons name="alarm-outline" size={22} color="#B98500" />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Thông báo"
          className="h-11 w-11 items-center justify-center rounded-[16px] bg-[#F9FBF2]"
          style={({ pressed }) => ({
            transform: [{ scale: pressed ? 0.97 : 1 }],
          })}>
          <Ionicons name="notifications-outline" size={22} color={COLORS.primary} />
        </Pressable>
      </View>
    </View>
  );
};

export default Header;
