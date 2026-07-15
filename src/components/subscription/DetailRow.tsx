import { COLORS } from '@/theme/colors.theme';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';

const DetailRow = ({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) => {
  return (
    <View className="flex-row items-center py-3">
      <View className="h-10 w-10 items-center justify-center rounded-[15px] bg-[#EAF0DE]">
        <MaterialCommunityIcons name={icon} size={19} color={COLORS.primary} />
      </View>
      <Text className="ml-3 flex-1 font-beVietnamPro text-sm text-textSecondary">{label}</Text>
      <Text className="max-w-[42%] text-right font-beVietnamProBold text-sm text-text">
        {value}
      </Text>
    </View>
  );
};

export default DetailRow;
