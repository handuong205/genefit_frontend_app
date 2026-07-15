import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Pressable, Switch, Text, View } from 'react-native';

import { COLORS } from '@/theme/colors.theme';

import { Reminder } from '../../screen/reminder/models/getReminderResponse.model';
import { formatReminderTime, getMealOption } from '../../constants/reminder.constants';

type ReminderCardProps = {
  reminder: Reminder;
  isToggling: boolean;
  onEdit: (reminder: Reminder) => void;
  onToggle: (reminder: Reminder, enabled: boolean) => void;
};

const ReminderCard = ({ reminder, isToggling, onEdit, onToggle }: ReminderCardProps) => {
  const meal = getMealOption(reminder.mealTime);

  return (
    <View
      className={`rounded-[24px] border p-[18px] shadow-sm ${
        reminder.enabled
          ? 'border-[#EBEEE3] bg-white'
          : 'border-[#E4E6DE] bg-[#F1F2ED] shadow-none'
      }`}>
      <View className="flex-row items-center justify-between">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Chỉnh sửa ${meal.label} lúc ${formatReminderTime(reminder.reminderTime)}`}
          onPress={() => onEdit(reminder)}
          className="flex-1 active:opacity-70">
          <Text
            className={`font-plusJakartaSans text-[42px] tracking-[-1.5px] ${
              reminder.enabled ? 'text-text' : 'text-[#969C8C]'
            }`}>
            {formatReminderTime(reminder.reminderTime)}
          </Text>
        </Pressable>
        <View className={`${isToggling ? 'opacity-60' : ''}`} >
          
          <Switch
            accessibilityLabel={`${reminder.enabled ? 'Tắt' : 'Bật'} ${meal.label}`}
            value={reminder.enabled}
            disabled={isToggling}
            onValueChange={(nextEnabled) => onToggle(reminder, nextEnabled)}
            trackColor={{ false: '#C7CCBD', true: '#A9C77C' }}
            thumbColor={reminder.enabled ? '#F6F6F2' : '#F6F6F2'}
            ios_backgroundColor="#C7CCBD"
          />
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Chỉnh sửa nhắc nhở"
        onPress={() => onEdit(reminder)}
        className="mt-2 flex-row items-center justify-between active:opacity-70">
        <View className="flex-row items-center gap-2 rounded-xl bg-surface px-2.5 py-1.5">
          <MaterialCommunityIcons
            name={meal.icon}
            size={17}
            color={reminder.enabled ? COLORS.primary : COLORS.textSecondary}
          />
          <Text
            className={`font-beVietnamProMedium text-[13px] ${
              reminder.enabled ? 'text-text' : 'text-[#969C8C]'
            }`}>
            {meal.label}
          </Text>
        </View>
        <View className="flex-row items-center">
          <Text className="font-beVietnamPro text-xs text-textSecondary">Chỉnh sửa</Text>
          <MaterialCommunityIcons name="chevron-right" size={18} color={COLORS.textSecondary} />
        </View>
      </Pressable>
    </View>
  );
};

export default ReminderCard;
