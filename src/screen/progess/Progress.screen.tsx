import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ProgressRecord, ProgressStatus } from '@/screen/progess/models/getProgress.model';
import { getProgressHistoryService } from '@/screen/progess/services/getProgress.service';
import { postWeightProgressService } from '@/screen/progess/services/postProgress.service';
import type { UserProfile, UserResponse } from '@/screen/profile/models/getUserProfile,model';
import { getProfileService } from '@/screen/profile/services/getProfile.service';
import { COLORS } from '@/theme/colors.theme';

const goalLabels: Record<UserProfile['goal'], string> = {
  LOSE_WEIGHT: 'Giảm cân',
  MAINTAIN: 'Giữ dáng',
  GAIN_WEIGHT: 'Tăng cân',
};

const activityLabels: Record<UserProfile['activityLevel'], string> = {
  SEDENTARY: 'Ít vận động',
  LIGHTLY_ACTIVE: 'Vận động nhẹ',
  MODERATELY_ACTIVE: 'Vận động vừa',
  VERY_ACTIVE: 'Vận động nhiều',
};

const progressStatusLabels: Record<ProgressStatus, string> = {
  ON_TRACK: 'Đúng tiến độ',
  FASTER: 'Nhanh hơn',
  SLOWER: 'Chậm hơn',
  COMPLETED: 'Hoàn thành',
};

const progressStatusTone: Record<ProgressStatus, { bg: string; text: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }> = {
  ON_TRACK: { bg: '#EDF5DD', text: COLORS.primary, icon: 'check-circle-outline' },
  FASTER: { bg: '#EAF3F7', text: '#5F91A5', icon: 'trending-up' },
  SLOWER: { bg: '#FFF3D6', text: '#A97A18', icon: 'clock-alert-outline' },
  COMPLETED: { bg: '#E8F6EF', text: '#4D9A73', icon: 'flag-checkered' },
};

const formatNumber = (value?: number | null, maximumFractionDigits = 1) => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';

  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits }).format(value);
};

const normalizeDecimalInput = (value: string) => {
  const cleaned = value.replace(/[^0-9.,]/g, '').replace(/,/g, '.');
  const [integer = '', ...decimalParts] = cleaned.split('.');
  const decimal = decimalParts.join('');

  if (!decimalParts.length) return integer;

  return `${integer}.${decimal}`;
};

const getDaysRemaining = (targetDate?: string) => {
  if (!targetDate) return undefined;

  const end = new Date(`${targetDate}T00:00:00`);
  if (Number.isNaN(end.getTime())) return undefined;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.ceil((end.getTime() - today.getTime()) / 86_400_000);
};

const ProgressScreen = () => {
  const { width } = useWindowDimensions();
  const [data, setData] = useState<UserResponse>();
  const [history, setHistory] = useState<ProgressRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentWeight, setCurrentWeight] = useState('');
  const [error, setError] = useState<string>();

  const loadProfile = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);

    setError(undefined);
    try {
      const [profileResponse, historyResponse] = await Promise.all([
        getProfileService(),
        getProgressHistoryService(),
      ]);
      setData(profileResponse);
      setHistory(Array.isArray(historyResponse.data) ? historyResponse.data : []);
    } catch {
      setError('Chưa thể tải mục tiêu của bạn.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleSaveWeight = async () => {
    const parsedWeight = Number(normalizeDecimalInput(currentWeight));

    if (!Number.isFinite(parsedWeight) || parsedWeight < 20 || parsedWeight > 300) {
      Alert.alert('Cân nặng chưa hợp lệ', 'Hãy nhập cân nặng hiện tại từ 20 đến 300 kg.');
      return;
    }

    try {
      setSaving(true);
      const result = await postWeightProgressService(parsedWeight);
      setCurrentWeight('');
      await loadProfile(true);
      Alert.alert('Đã cập nhật cân nặng', result?.message ?? 'Tiến trình của bạn đã được ghi lại.');
    } catch (requestError) {
      const message =
        typeof requestError === 'object' && requestError && 'message' in requestError
          ? String(requestError.message)
          : 'Chưa thể cập nhật cân nặng. Vui lòng thử lại.';
      Alert.alert('Cập nhật thất bại', message);
    } finally {
      setSaving(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile])
  );

  const profile = data?.userProfile;
  const daysRemaining = useMemo(() => getDaysRemaining(profile?.targetDate), [profile?.targetDate]);
  const weightGap =
    typeof profile?.targetWeightKg === 'number' && typeof profile?.weightKg === 'number'
      ? profile.targetWeightKg - profile.weightKg
      : undefined;
  const goalDirection =
    typeof weightGap === 'number'
      ? weightGap === 0
        ? 'Đã chạm mốc'
        : weightGap > 0
          ? 'Cần tăng'
          : 'Cần giảm'
      : 'Mục tiêu';
  const cardPadding = width < 380 ? 18 : 22;

  if (loading && !data) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#EEF1E2] px-8">
        <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />
        <ActivityIndicator color={COLORS.primary} />
        <Text className="mt-3 text-center font-beVietnamPro text-sm text-textSecondary">
          Đang lấy mục tiêu từ hồ sơ...
        </Text>
      </SafeAreaView>
    );
  }

  if (error && !data) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#EEF1E2] px-8">
        <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />
        <View className="h-14 w-14 items-center justify-center rounded-[22px] bg-white">
          <MaterialCommunityIcons name="cloud-alert-outline" size={30} color={COLORS.textSecondary} />
        </View>
        <Text className="mt-5 text-center font-plusJakartaBold text-xl text-text">
          Mục tiêu chưa sẵn sàng
        </Text>
        <Text className="mt-2 text-center font-beVietnamPro text-sm leading-5 text-textSecondary">
          {error}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => loadProfile()}
          className="mt-6 rounded-full bg-primary px-6 py-3">
          <Text className="font-beVietnamProBold text-white">Thử lại</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#EEF1E2]">
      <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadProfile(true)}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 14, paddingBottom: 132 }}>
        <View className="flex-row items-center justify-between">
          <View className="min-w-0 flex-1 pr-4">
            <Text className="font-beVietnamProMedium text-xs uppercase tracking-[2px] text-primary">
              Theo dõi mục tiêu
            </Text>
            <Text className="mt-2 font-plusJakartaBold text-[30px] leading-9 text-text">
              Tiến trình của bạn
            </Text>
          </View>
          <View className="h-12 w-12 items-center justify-center rounded-full bg-white">
            <MaterialCommunityIcons name="chart-timeline-variant" size={24} color={COLORS.primary} />
          </View>
        </View>

        {!profile ? (
          <View className="mt-8 rounded-[32px] bg-white p-6">
            <View className="h-12 w-12 items-center justify-center rounded-[18px] bg-[#EAF0DD]">
              <MaterialCommunityIcons name="account-edit-outline" size={24} color={COLORS.primary} />
            </View>
            <Text className="mt-5 font-plusJakartaBold text-xl text-text">
              Bạn chưa hoàn tất hồ sơ
            </Text>
            <Text className="mt-2 font-beVietnamPro text-sm leading-6 text-textSecondary">
              Hãy cập nhật cân nặng, mục tiêu và ngày hoàn thành để Genefit hiển thị tiến trình rõ hơn.
            </Text>
          </View>
        ) : (
          <>
            <View
              className="mt-8 rounded-[36px] bg-[#DCE5C7] p-[5px]"
              style={{
                shadowColor: '#758451',
                shadowOffset: { width: 0, height: 18 },
                shadowOpacity: 0.12,
                shadowRadius: 28,
                elevation: 5,
              }}>
              <View className="rounded-[31px] bg-primary" style={{ padding: cardPadding }}>
                <View className="flex-row items-start justify-between">
                  <View className="min-w-0 flex-1 pr-4">
                    <Text className="font-beVietnamProMedium text-xs uppercase tracking-[1.8px] text-white/70">
                      {goalLabels[profile.goal]}
                    </Text>
                    <Text className="mt-3 font-plusJakartaBold text-[36px] leading-[42px] text-white">
                      {formatNumber(profile.targetWeightKg)}
                      <Text className="font-beVietnamProBold text-lg text-white/70"> kg</Text>
                    </Text>
                    <Text className="mt-2 font-beVietnamPro text-sm text-white/75">
                      Mục tiêu cân nặng của bạn
                    </Text>
                  </View>
                  <View className="h-14 w-14 items-center justify-center rounded-[21px] bg-white/18">
                    <MaterialCommunityIcons name="flag-checkered" size={25} color="#FFF" />
                  </View>
                </View>

                <View className="my-6 h-[1px] bg-white/20" />

                <View className="flex-row gap-3">
                  <HeroChip
                    label={goalDirection}
                    value={`${formatNumber(Math.abs(weightGap ?? 0))} kg`}
                  />
                  <HeroChip
                    label="Còn lại"
                    value={
                      typeof daysRemaining === 'number'
                        ? daysRemaining > 0
                          ? `${daysRemaining} ngày`
                          : 'Đến hạn'
                        : '—'
                    }
                  />
                </View>
              </View>
            </View>

            <View className="mt-5 flex-row gap-3">
              <MetricCard
                icon="scale-bathroom"
                label="Hiện tại"
                value={`${formatNumber(profile.weightKg)} kg`}
              />
              <MetricCard
                icon="fire"
                label="Mục tiêu ngày"
                value={`${formatNumber(Math.round(profile.baseTargetCalorie), 0)} kcal`}
              />
            </View>

            <View className="mt-3 flex-row gap-3">
              <MetricCard
                icon="calendar-end"
                label="Ngày hoàn thành"
                value={profile.targetDate || '—'}
              />
              <MetricCard
                icon="run"
                label="Nhịp vận động"
                value={activityLabels[profile.activityLevel]}
              />
            </View>

            <View className="mt-5 rounded-[30px] bg-white p-5">
              <View className="flex-row items-center">
                <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EDF2E3]">
                  <MaterialCommunityIcons name="scale" size={22} color={COLORS.primary} />
                </View>
                <View className="ml-3 min-w-0 flex-1">
                  <Text className="font-plusJakartaBold text-lg text-text">
                    Cập nhật cân nặng
                  </Text>
                  <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">
                    Mỗi ngày lưu một mốc để theo dõi tiến độ
                  </Text>
                </View>
              </View>

              <View className="mt-5 flex-row items-center rounded-[24px] bg-[#F3F6E9] px-4">
                <TextInput
                  accessibilityLabel="Nhập cân nặng hiện tại"
                  value={currentWeight}
                  onChangeText={(value) => setCurrentWeight(normalizeDecimalInput(value))}
                  keyboardType="default"
                  placeholder={`${formatNumber(profile.weightKg)} kg`}
                  placeholderTextColor="#9AA28F"
                  className="min-h-[58px] flex-1 font-plusJakartaBold text-xl text-text"
                />
                <Text className="font-beVietnamProBold text-textSecondary">kg</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={handleSaveWeight}
                className={`mt-4 flex-row items-center justify-between rounded-full py-2 pl-5 pr-2 ${
                  saving ? 'bg-[#B5C69B]' : 'bg-primary'
                }`}
                style={({ pressed }) => ({
                  transform: [{ scale: pressed && !saving ? 0.98 : 1 }],
                })}>
                <Text className="font-beVietnamProBold text-white">
                  {saving ? 'Đang lưu...' : 'Lưu cân nặng'}
                </Text>
                <View className="h-10 w-10 items-center justify-center rounded-full bg-white/20">
                  {saving ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <MaterialCommunityIcons name="check" size={20} color="#FFF" />
                  )}
                </View>
              </Pressable>
            </View>

            <View className="mt-5 rounded-[30px] bg-white p-5">
              <View className="flex-row items-center">
                <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EDF2E3]">
                  <MaterialCommunityIcons name="bullseye-arrow" size={22} color={COLORS.primary} />
                </View>
                <View className="ml-3 min-w-0 flex-1">
                  <Text className="font-plusJakartaBold text-lg text-text">Tóm tắt mục tiêu</Text>
                  <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">
                    Dữ liệu được lấy từ hồ sơ cá nhân
                  </Text>
                </View>
              </View>

              <View className="mt-5 gap-4">
                <DetailRow label="Cân nặng hiện tại" value={`${formatNumber(profile.weightKg)} kg`} />
                <View className="h-[1px] bg-[#E8ECDE]" />
                <DetailRow label="Cân nặng mục tiêu" value={`${formatNumber(profile.targetWeightKg)} kg`} />
                <View className="h-[1px] bg-[#E8ECDE]" />
                <DetailRow label="Calories mục tiêu" value={`${formatNumber(profile.baseTargetCalorie, 0)} kcal`} />
              </View>
            </View>

            <View className="mt-5 rounded-[30px] bg-white p-5">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="font-plusJakartaBold text-lg text-text">Lịch sử cân nặng</Text>
                  <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">
                    {history.length ? `${history.length} mốc gần nhất` : 'Chưa có dữ liệu'}
                  </Text>
                </View>
                <View className="h-10 w-10 items-center justify-center rounded-[15px] bg-[#EDF2E3]">
                  <MaterialCommunityIcons name="history" size={20} color={COLORS.primary} />
                </View>
              </View>

              <View className="mt-5">
                {history.length ? (
                  history.map((item, index) => (
                    <HistoryRow
                      key={item.progressId}
                      item={item}
                      isLast={index === history.length - 1}
                    />
                  ))
                ) : (
                  <View className="items-center rounded-[24px] bg-[#F3F6E9] px-5 py-7">
                    <MaterialCommunityIcons name="chart-line-variant" size={28} color="#9AA88A" />
                    <Text className="mt-3 text-center font-beVietnamPro text-sm text-textSecondary">
                      Nhập cân nặng hôm nay để bắt đầu tạo lịch sử.
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const HeroChip = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-1 rounded-[23px] bg-white/14 px-4 py-3">
    <Text className="font-beVietnamPro text-xs text-white/68">{label}</Text>
    <Text className="mt-1 font-plusJakartaBold text-lg text-white">{value}</Text>
  </View>
);

const MetricCard = ({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) => (
  <View className="flex-1 rounded-[26px] bg-white p-4">
    <View className="h-10 w-10 items-center justify-center rounded-[15px] bg-[#EDF2E3]">
      <MaterialCommunityIcons name={icon} size={20} color={COLORS.primary} />
    </View>
    <Text className="mt-4 font-beVietnamPro text-xs text-textSecondary">{label}</Text>
    <Text className="mt-1 font-plusJakartaBold text-base text-text">{value}</Text>
  </View>
);

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <View className="flex-row items-center justify-between">
    <Text className="font-beVietnamPro text-sm text-textSecondary">{label}</Text>
    <Text className="ml-4 max-w-[48%] text-right font-beVietnamProBold text-sm text-text">
      {value}
    </Text>
  </View>
);

const HistoryRow = ({ item, isLast }: { item: ProgressRecord; isLast: boolean }) => {
  const tone = progressStatusTone[item.progressStatus] ?? progressStatusTone.ON_TRACK;

  return (
    <View className="flex-row">
      <View className="items-center pr-3">
        <View className="h-10 w-10 items-center justify-center rounded-[15px]" style={{ backgroundColor: tone.bg }}>
          <MaterialCommunityIcons name={tone.icon} size={19} color={tone.text} />
        </View>
        {!isLast ? <View className="w-[1px] flex-1 bg-[#E3E9D8]" /> : null}
      </View>
      <View className={`min-w-0 flex-1 ${isLast ? 'pb-0' : 'pb-5'}`}>
        <View className="flex-row items-start justify-between">
          <View className="min-w-0 flex-1 pr-3">
            <Text className="font-plusJakartaBold text-base text-text">
              {formatNumber(item.currentWeight)} kg
            </Text>
            <Text className="mt-1 font-beVietnamPro text-xs text-textSecondary">
              {item.recordedDate}
            </Text>
          </View>
          <View className="rounded-full px-3 py-1.5" style={{ backgroundColor: tone.bg }}>
            <Text className="font-beVietnamProBold text-[11px]" style={{ color: tone.text }}>
              {progressStatusLabels[item.progressStatus] ?? 'Đã ghi'}
            </Text>
          </View>
        </View>
        <View className="mt-3 h-2 overflow-hidden rounded-full bg-[#EEF1E4]">
          <View
            className="h-full rounded-full"
            style={{
              width: `${Math.max(0, Math.min(item.progressPercent ?? 0, 100))}%`,
              backgroundColor: tone.text,
            }}
          />
        </View>
        <Text className="mt-2 font-beVietnamPro text-xs text-textSecondary">
          Hoàn thành {formatNumber(item.progressPercent, 0)}%
        </Text>
      </View>
    </View>
  );
};

export default ProgressScreen;
