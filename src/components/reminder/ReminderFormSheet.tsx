import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { COLORS } from '@/theme/colors.theme';
import { cancelReminderNotification } from '@/utils/notiReminder.util';

import { MealTime, Reminder } from '../../screen/reminder/models/getReminderResponse.model';
import { createReminderService } from '../../screen/reminder/services/createReminder.service';
import { deleteReminderService } from '../../screen/reminder/services/deleteReminder.service';
import { updateReminder } from '../../screen/reminder/services/updateReminder.service';
import {
  formatReminderTime,
  HOURS,
  MEAL_OPTIONS,
  MINUTES,
} from '../../constants/reminder.constants';
import TimeWheel, { TIME_WHEEL_ITEM_HEIGHT } from './TimeWheel';

export type ReminderFormSheetHandle = {
  presentCreate: () => void;
  presentEdit: (reminder: Reminder) => void;
};

type ReminderFormSheetProps = {
  bottomInset: number;
  onChanged: () => Promise<void>;
  onDeleted: (reminderId: number) => void;
};

const ReminderFormSheet = forwardRef<ReminderFormSheetHandle, ReminderFormSheetProps>(
  ({ bottomInset, onChanged, onDeleted }, ref) => {
    const sheetRef = useRef<BottomSheetModal>(null);
    const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
    const [hour, setHour] = useState('07');
    const [minute, setMinute] = useState('00');
    const [mealTime, setMealTime] = useState<MealTime>('BREAKFAST');
    const [enabled, setEnabled] = useState(true);
    const [pickerSession, setPickerSession] = useState(0);
    const [isSaving, setIsSaving] = useState(false);

    useImperativeHandle(ref, () => ({
      presentCreate: () => {
        setEditingReminder(null);
        setHour('07');
        setMinute('00');
        setMealTime('BREAKFAST');
        setEnabled(true);
        setPickerSession((current) => current + 1);
        sheetRef.current?.present();
      },
      presentEdit: (reminder) => {
        const [nextHour, nextMinute] = formatReminderTime(reminder.reminderTime).split(':');
        setEditingReminder(reminder);
        setHour(nextHour);
        setMinute(nextMinute);
        setMealTime(reminder.mealTime);
        setEnabled(reminder.enabled);
        setPickerSession((current) => current + 1);
        sheetRef.current?.present();
      },
    }));

    const handleSave = async () => {
      if (isSaving) return;

      setIsSaving(true);
      const body = { mealTime, reminderTime: `${hour}:${minute}`, enabled };

      try {
        if (editingReminder) {
          await updateReminder(editingReminder.reminderId, body);
        } else {
          await createReminderService(body);
        }
        await onChanged();
        sheetRef.current?.dismiss();
      } catch {
        Alert.alert(
          editingReminder ? 'Chưa thể cập nhật' : 'Chưa thể tạo nhắc nhở',
          'Vui lòng kiểm tra thông tin và thử lại.'
        );
      } finally {
        setIsSaving(false);
      }
    };

    const handleDelete = () => {
      if (!editingReminder || isSaving) return;

      const reminderId = editingReminder.reminderId;
      Alert.alert('Xóa nhắc nhở?', 'Nhắc nhở này sẽ bị xóa vĩnh viễn.', [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            setIsSaving(true);
            try {
              await deleteReminderService(reminderId);
              await cancelReminderNotification(reminderId).catch((error) => {
                console.warn(
                  'KhÃ´ng thá»ƒ há»§y thÃ´ng bÃ¡o nháº¯c nhá»Ÿ trÃªn thiáº¿t bá»‹:',
                  error
                );
              });
              onDeleted(reminderId);
              sheetRef.current?.dismiss();
            } catch {
              Alert.alert('Chưa thể xóa', 'Vui lòng thử lại sau.');
            } finally {
              setIsSaving(false);
            }
          },
        },
      ]);
    };

    const renderBackdrop = (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.35} />
    );

    return (
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        snapPoints={['80%']}
        enablePanDownToClose={!isSaving}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={styles.handle}
        backgroundStyle={styles.background}>
        <BottomSheetView style={{ flex: 1, paddingBottom: Math.max(bottomInset, 16) }}>
          <View className="flex-1 px-5">
            <View className="min-h-12 flex-row items-center justify-between">
              <Pressable
                disabled={isSaving}
                onPress={() => sheetRef.current?.dismiss()}
                hitSlop={8}>
                <Text className="font-beVietnamProMedium text-base text-textSecondary">Hủy</Text>
              </Pressable>
              <Text className="font-beVietnamProBold text-[17px] text-text">
                {editingReminder ? 'Sửa nhắc nhở' : 'Nhắc nhở mới'}
              </Text>
              <Pressable disabled={isSaving} onPress={handleSave} hitSlop={8}>
                {isSaving ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <Text className="font-beVietnamProBold text-base text-primary">Lưu</Text>
                )}
              </Pressable>
            </View>

            <View
              className="relative mt-1 flex-row items-center justify-center"
              style={{ height: TIME_WHEEL_ITEM_HEIGHT * 5 }}>
              <View
                pointerEvents="none"
                className="absolute h-12 w-[200px] rounded-xl bg-[#E8EBDD]"
                style={{ top: TIME_WHEEL_ITEM_HEIGHT * 2 }}
              />
              <View className="pb-2">
                <TimeWheel
                  key={`hour-${pickerSession}`}
                  data={HOURS}
                  value={hour}
                  onChange={setHour}
                />
              </View>
              <View className="pb-5">
                <Text
                  className="h-12 w-6 text-center font-plusJakartaSans text-3xl text-text"
                  style={{ lineHeight: TIME_WHEEL_ITEM_HEIGHT }}>
                  :
                </Text>
              </View>

              <View className="pb-2">
                <TimeWheel
                  key={`minute-${pickerSession}`}
                  data={MINUTES}
                  value={minute}
                  onChange={setMinute}
                />
              </View>
            </View>

            <Text className="mb-2 font-beVietnamProBold text-[10px] tracking-[1.3px] text-textSecondary">
              BỮA ĂN
            </Text>
            <View className="flex-row gap-1 rounded-[18px] bg-[#E8EBDD] p-1">
              {MEAL_OPTIONS.map((option) => {
                const isSelected = mealTime === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => setMealTime(option.value)}
                    className={`min-h-[46px] flex-1 flex-row items-center justify-center gap-1 rounded-[14px] ${
                      isSelected ? 'bg-primary' : ''
                    }`}>
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={18}
                      color={isSelected ? COLORS.white : COLORS.textSecondary}
                    />
                    <Text
                      className={`text-[13px] ${
                        isSelected
                          ? 'font-beVietnamProBold text-white'
                          : 'font-beVietnamProMedium text-textSecondary'
                      }`}>
                      {option.shortLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View className="mt-3.5 min-h-[68px] flex-row items-center justify-between rounded-[18px] bg-white px-[15px]">
              <View>
                <Text className="font-beVietnamProBold text-sm text-text">Bật nhắc nhở</Text>
                <Text className="mt-0.5 font-beVietnamPro text-[11px] text-textSecondary">
                  Nhận thông báo vào giờ đã chọn
                </Text>
              </View>
              <View className="">
                <Switch
                  value={enabled}
                  onValueChange={setEnabled}
                  trackColor={{ false: '#C7CCBD', true: '#A9C77C' }}
                  thumbColor={enabled ? COLORS.primary : '#F6F6F2'}
                  ios_backgroundColor="#C7CCBD"
                />
              </View>
            </View>

            {editingReminder ? (
              <Pressable
                disabled={isSaving}
                onPress={handleDelete}
                className="mt-3 h-12 flex-row items-center justify-center gap-2 rounded-2xl bg-[#FDEDEC] active:opacity-80">
                <MaterialCommunityIcons
                  name="trash-can-outline"
                  size={20}
                  color={COLORS.tertiary}
                />
                <Text className="font-beVietnamProBold text-sm text-tertiary">Xóa nhắc nhở</Text>
              </Pressable>
            ) : null}
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

ReminderFormSheet.displayName = 'ReminderFormSheet';

const styles = StyleSheet.create({
  background: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: '#F7F8F2',
  },
  handle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#C7CCBD',
  },
});

export default ReminderFormSheet;
