import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type WeekCalendarProps = {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
};

type CalendarMode = 'week' | 'month';

type CalendarCell = {
  dateKey: string;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
};

const WEEKDAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const MONTH_LABELS = [
  'Tháng 1',
  'Tháng 2',
  'Tháng 3',
  'Tháng 4',
  'Tháng 5',
  'Tháng 6',
  'Tháng 7',
  'Tháng 8',
  'Tháng 9',
  'Tháng 10',
  'Tháng 11',
  'Tháng 12',
];

const pad = (value: number) => `${value}`.padStart(2, '0');

const formatDateKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const parseDateKey = (dateKey: string) => {
  const [year, month, day] = dateKey.split('-').map((value) => Number(value));
  return new Date(year, month - 1, day);
};

const getTodayKey = () => formatDateKey(new Date());

const shiftDate = (dateKey: string, offset: number) => {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + offset);
  return formatDateKey(date);
};

const shiftMonth = (dateKey: string, offset: number) => {
  const date = parseDateKey(dateKey);
  return formatDateKey(new Date(date.getFullYear(), date.getMonth() + offset, 1));
};

const getWeekDates = (dateKey: string) => {
  const anchor = parseDateKey(dateKey);
  const dayFromMonday = (anchor.getDay() + 6) % 7;
  anchor.setDate(anchor.getDate() - dayFromMonday);

  return WEEKDAY_LABELS.map((label, index) => {
    const date = new Date(anchor);
    date.setDate(anchor.getDate() + index);

    return {
      label,
      dateKey: formatDateKey(date),
      day: date.getDate(),
      isToday: formatDateKey(date) === getTodayKey(),
    };
  });
};

const getMonthGrid = (dateKey: string): CalendarCell[] => {
  const date = parseDateKey(dateKey);
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1);
  gridStart.setDate(1 - startOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const cellDate = new Date(gridStart);
    cellDate.setDate(gridStart.getDate() + index);

    return {
      dateKey: formatDateKey(cellDate),
      day: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month,
      isToday: formatDateKey(cellDate) === getTodayKey(),
    };
  });
};

const WeekCalendar = ({ selectedDate, onSelectDate }: WeekCalendarProps) => {
  const [mode, setMode] = useState<CalendarMode>('week');
  const [viewDate, setViewDate] = useState(selectedDate);

  useEffect(() => {
    setViewDate(selectedDate);
  }, [selectedDate]);

  const weekDates = useMemo(() => getWeekDates(viewDate), [viewDate]);
  const monthGrid = useMemo(() => getMonthGrid(viewDate), [viewDate]);
  const viewDateObject = useMemo(() => parseDateKey(viewDate), [viewDate]);
  const weekLabel = `${weekDates[0].day}/${weekDates[0].dateKey.split('-')[1]} - ${
    weekDates[6].day
  }/${weekDates[6].dateKey.split('-')[1]}`;
  const monthLabel = `${MONTH_LABELS[viewDateObject.getMonth()]} ${viewDateObject.getFullYear()}`;

  return (
    <View className="mt-4 rounded-[28px] bg-white p-4">
      <View className="flex-row items-center rounded-2xl bg-[#F3F6E9] p-1">
        <Pressable
          onPress={() => setMode('week')}
          className={`flex-1 rounded-2xl py-2 ${
            mode === 'week' ? 'bg-primary' : 'bg-transparent'
          }`}>
          <Text className={`text-center font-plusJakartaBold text-sm ${
            mode === 'week' ? 'text-white' : 'text-textSecondary'
          }`}>
            Theo tuần
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode('month')}
          className={`flex-1 rounded-2xl py-2 ${
            mode === 'month' ? 'bg-primary' : 'bg-transparent'
          }`}>
          <Text className={`text-center font-plusJakartaBold text-sm ${
            mode === 'month' ? 'text-white' : 'text-textSecondary'
          }`}>
            Theo tháng
          </Text>
        </Pressable>
      </View>

      {mode === 'week' ? (
        <>
          <View className="mt-4 flex-row items-center justify-between px-1">
            <Pressable
              accessibilityLabel="Tuần trước"
              onPress={() => setViewDate((current) => shiftDate(current, -7))}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#F3F6E9]">
              <Ionicons name="chevron-back" size={20} color="#456805" />
            </Pressable>

            <Text className="font-plusJakartaBold text-sm text-primary">{weekLabel}</Text>

            <Pressable
              accessibilityLabel="Tuần sau"
              onPress={() => setViewDate((current) => shiftDate(current, 7))}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#F3F6E9]">
              <Ionicons name="chevron-forward" size={20} color="#456805" />
            </Pressable>
          </View>

          <View className="mt-4 flex-row justify-between">
            {weekDates.map((date) => {
              const isSelected = date.dateKey === selectedDate;
              return (
                <Pressable
                  key={date.dateKey}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelectDate(date.dateKey)}
                  className={`min-w-[42px] flex-1 items-center rounded-2xl px-1 py-3 ${
                    isSelected ? 'bg-primary' : 'bg-white'
                  }`}>
                  <Text className={`text-xs ${isSelected ? 'text-white' : 'text-textSecondary'}`}>
                    {date.label}
                  </Text>
                  <Text
                    className={`mt-2 font-plusJakartaBold text-lg ${
                      isSelected ? 'text-white' : date.isToday ? 'text-primary' : 'text-text'
                    }`}>
                    {date.day}
                  </Text>
                  <View
                    className={`mt-2 h-1.5 w-1.5 rounded-full ${
                      date.isToday ? (isSelected ? 'bg-white' : 'bg-primary') : 'bg-transparent'
                    }`}
                  />
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <>
          <View className="mt-4 flex-row items-center justify-between px-1">
            <Pressable
              accessibilityLabel="Tháng trước"
              onPress={() => setViewDate((current) => shiftMonth(current, -1))}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#F3F6E9]">
              <Ionicons name="chevron-back" size={20} color="#456805" />
            </Pressable>

            <Text className="font-plusJakartaBold text-sm text-primary">{monthLabel}</Text>

            <Pressable
              accessibilityLabel="Tháng sau"
              onPress={() => setViewDate((current) => shiftMonth(current, 1))}
              className="h-9 w-9 items-center justify-center rounded-full bg-[#F3F6E9]">
              <Ionicons name="chevron-forward" size={20} color="#456805" />
            </Pressable>
          </View>

          <View className="mt-4 flex-row justify-between px-1">
            {WEEKDAY_LABELS.map((label) => (
              <Text key={label} className="w-[14.2%] text-center text-xs font-semibold text-textSecondary">
                {label}
              </Text>
            ))}
          </View>

          <View className="mt-2 flex-row flex-wrap">
            {monthGrid.map((cell) => {
              const isSelected = cell.dateKey === selectedDate;

              return (
                <Pressable
                  key={cell.dateKey}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelectDate(cell.dateKey)}
                  className={`mb-2 w-[14.285%] items-center rounded-2xl py-2 ${
                    isSelected ? 'bg-primary' : 'bg-transparent'
                  }`}>
                  <Text
                    className={`text-sm ${
                      isSelected ? 'font-plusJakartaBold text-white' : 'text-text'
                    } ${cell.isCurrentMonth ? '' : 'opacity-35'}`}>
                    {cell.day}
                  </Text>
                  <View
                    className={`mt-1 h-1.5 w-1.5 rounded-full ${
                      cell.isToday ? (isSelected ? 'bg-white' : 'bg-primary') : 'bg-transparent'
                    }`}
                  />
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <Pressable
        onPress={() => {
          const today = getTodayKey();
          setViewDate(today);
          onSelectDate(today);
        }}
        className="mt-4 rounded-2xl bg-[#DDEBC5] py-3">
        <Text className="text-center font-plusJakartaBold text-primary">Về hôm nay</Text>
      </Pressable>
    </View>
  );
};

export default WeekCalendar;
