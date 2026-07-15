import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, Text, View } from 'react-native';

import { COLORS } from '@/theme/colors.theme';

type ReminderEmptyStateProps = {
  onCreate: () => void;
};

const ReminderEmptyState = ({ onCreate }: ReminderEmptyStateProps) => (
  <View className="flex-1 items-center justify-center pb-20">
    <View className="h-[82px] w-[82px] items-center justify-center rounded-[28px] bg-surface">
      <MaterialCommunityIcons name="alarm-off" size={42} color={COLORS.textSecondary} />
    </View>
    <Text className="mt-[18px] font-beVietnamProBold text-[19px] text-text">
      Chưa có nhắc nhở
    </Text>
    <Text className="mt-1.5 font-beVietnamPro text-sm text-textSecondary">
      Tạo báo thức cho bữa ăn đầu tiên của bạn.
    </Text>
    <Pressable
      onPress={onCreate}
      className="mt-5 flex-row items-center gap-2 rounded-2xl bg-primary px-[18px] py-3 active:opacity-80">
      <MaterialCommunityIcons name="plus" size={20} color={COLORS.white} />
      <Text className="font-beVietnamProBold text-sm text-white">Tạo nhắc nhở</Text>
    </Pressable>
  </View>
);

export default ReminderEmptyState;
