import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Text, View } from 'react-native';

import { COLORS } from '@/theme/colors.theme';

type ReminderSummaryProps = {
  enabledCount: number;
};

const ReminderSummary = ({ enabledCount }: ReminderSummaryProps) => (
  <View className="mx-5 mb-5 flex-row items-center rounded-[22px] bg-background p-4">
    <View className="h-11 w-11 items-center justify-center rounded-[15px] bg-surface">
      <MaterialCommunityIcons name="alarm" size={24} color={COLORS.primary} />
    </View>
    <View className="ml-3 flex-1">
      <Text className="font-beVietnamProBold text-sm text-text">
        {enabledCount} nhắc nhở đang bật
      </Text>
      <Text className="mt-0.5 font-beVietnamPro text-xs leading-[17px] text-textSecondary">
        Ăn đúng giờ để cơ thể luôn tràn đầy năng lượng.
      </Text>
    </View>
  </View>
);

export default ReminderSummary;
