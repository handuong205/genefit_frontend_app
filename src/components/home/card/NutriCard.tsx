import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, View } from 'react-native';

type MacroCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
  bg: string;
  featured?: boolean;
};

const NutriCard = ({ icon, label, value, color, bg, featured = false }: MacroCardProps) => {
  if (featured) {
    return (
      <View className="flex-row items-center rounded-[26px] bg-white px-4 py-4">
        <View
          className="h-14 w-14 items-center justify-center rounded-[20px]"
          style={{ backgroundColor: bg }}>
          <Ionicons name={icon} size={25} color={color} />
        </View>

        <View className="ml-4 min-w-0 flex-1">
          <Text className="font-beVietnamProMedium text-sm text-textSecondary">{label}</Text>
          <Text className="mt-1 font-plusJakartaBold text-3xl text-text">{value}</Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 rounded-[24px] bg-white px-3 py-4">
      <View
        className="h-10 w-10 items-center justify-center rounded-[16px]"
        style={{ backgroundColor: bg }}>
        <Ionicons name={icon} size={20} color={color} />
      </View>

      <Text className="mt-4 font-plusJakartaBold text-xl text-text">{value}</Text>

      <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">{label}</Text>
    </View>
  );
};

export default NutriCard;
