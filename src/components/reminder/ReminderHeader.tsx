import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '@/theme/colors.theme';

type ReminderHeaderProps = {
  topInset: number;
  onBack: () => void;
  onAdd: () => void;
};

const ReminderHeader = ({ topInset, onBack, onAdd }: ReminderHeaderProps) => (
  <View className="flex-row items-center px-5 pb-4" style={{ paddingTop: topInset + 10 }}>
    {/* <Pressable
      accessibilityRole="button"
      accessibilityLabel="Quay lại"
      hitSlop={12}
      onPress={onBack}
      className="h-11 w-11 items-center justify-center rounded-full bg-surface">
      <MaterialCommunityIcons name="chevron-left" size={30} color={COLORS.text} />
    </Pressable> */}
    <TouchableOpacity
      className="h-11 w-11 items-center justify-center rounded-full "
      onPress={onBack}>
      <MaterialCommunityIcons name="arrow-left" size={32} color={COLORS.primary} />
    </TouchableOpacity>

    <View className="ml-3.5 flex-1">
      <Text className="font-beVietnamProBold text-[10px] tracking-[1.4px] text-primary">
        THÓI QUEN ĂN UỐNG
      </Text>
      <Text className="mt-0.5 font-plusJakartaSans text-[28px] text-text">Nhắc nhở</Text>
    </View>

    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Thêm nhắc nhở"
      hitSlop={8}
      onPress={onAdd}
      className="h-11 w-11 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/30">
      <MaterialCommunityIcons name="plus" size={26} color={COLORS.white} />
    </Pressable>
  </View>
);

export default ReminderHeader;
