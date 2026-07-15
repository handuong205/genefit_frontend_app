import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RootStackParamList } from '@/navigation/Navigations';
import { COLORS } from '@/theme/colors.theme';
import { handleToggleReminder, syncReminderNotifications } from '@/utils/notiReminder.util';

import ReminderCard from '../../components/reminder/ReminderCard';
import ReminderEmptyState from '../../components/reminder/ReminderEmptyState';
import ReminderFormSheet, {
  type ReminderFormSheetHandle,
} from '../../components/reminder/ReminderFormSheet';
import ReminderHeader from '../../components/reminder/ReminderHeader';
import ReminderSummary from '../../components/reminder/ReminderSummary';
import { normalizeReminders } from '../../constants/reminder.constants';
import { Reminder } from './models/getReminderResponse.model';
import { getReminderService } from './services/getReminder.service';

const ReminderScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const formSheetRef = useRef<ReminderFormSheetHandle>(null);
  const toggleLocksRef = useRef(new Set<number>());

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [togglingIds, setTogglingIds] = useState<number[]>([]);

  const fetchReminders = async () => {
    const response = await getReminderService();
    const nextReminders = normalizeReminders(response).sort((first, second) =>
      first.reminderTime.localeCompare(second.reminderTime)
    );
    setReminders(nextReminders);
    await syncReminderNotifications(nextReminders).catch((error) => {
      console.warn('Không thể đồng bộ lịch nhắc nhở trên thiết bị:', error);
    });
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        await fetchReminders();
      } catch {
        Alert.alert('Không thể tải nhắc nhở', 'Vui lòng kiểm tra kết nối và thử lại.');
      } finally {
        setIsLoading(false);
      }
    };

    void loadInitialData();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchReminders();
    } catch {
      Alert.alert('Không thể làm mới', 'Vui lòng thử lại sau.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggle = async (reminder: Reminder, nextEnabled: boolean) => {
    if (toggleLocksRef.current.has(reminder.reminderId)) return;

    const previousEnabled = reminder.enabled;
    toggleLocksRef.current.add(reminder.reminderId);
    setTogglingIds((current) => [...current, reminder.reminderId]);
    setReminders((current) =>
      current.map((item) =>
        item.reminderId === reminder.reminderId ? { ...item, enabled: nextEnabled } : item
      )
    );

    try {
      await handleToggleReminder(reminder, nextEnabled);
    } catch {
      setReminders((current) =>
        current.map((item) =>
          item.reminderId === reminder.reminderId
            ? { ...item, enabled: previousEnabled }
            : item
        )
      );
      Alert.alert('Chưa thể cập nhật', 'Trạng thái nhắc nhở chưa được thay đổi.');
    } finally {
      toggleLocksRef.current.delete(reminder.reminderId);
      setTogglingIds((current) => current.filter((id) => id !== reminder.reminderId));
    }
  };

  return (
    <View className="flex-1 bg-[#F7F8F2]">
      <ReminderHeader
        topInset={insets.top}
        onBack={() => navigation.goBack()}
        onAdd={() => formSheetRef.current?.presentCreate()}
      />
      <ReminderSummary
        enabledCount={reminders.filter((reminder) => reminder.enabled).length}
      />

      {isLoading ? (
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text className="font-beVietnamPro text-sm text-textSecondary">
            Đang tải nhắc nhở...
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow gap-3 px-5"
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          showsVerticalScrollIndicator={false}>
          {reminders.length === 0 ? (
            <ReminderEmptyState onCreate={() => formSheetRef.current?.presentCreate()} />
          ) : (
            reminders.map((reminder) => (
              <ReminderCard
                key={reminder.reminderId}
                reminder={reminder}
                isToggling={togglingIds.includes(reminder.reminderId)}
                onEdit={(selectedReminder) =>
                  formSheetRef.current?.presentEdit(selectedReminder)
                }
                onToggle={handleToggle}
              />
            ))
          )}
        </ScrollView>
      )}

      <ReminderFormSheet
        ref={formSheetRef}
        bottomInset={insets.bottom}
        onChanged={fetchReminders}
        onDeleted={(reminderId) =>
          setReminders((current) =>
            current.filter((reminder) => reminder.reminderId !== reminderId)
          )
        }
      />
    </View>
  );
};

export default ReminderScreen;
