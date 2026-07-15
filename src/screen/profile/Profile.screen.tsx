import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6'
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/useAuthStore';
import { COLORS } from '@/theme/colors.theme';
import type { UserProfile, UserResponse } from './models/getUserProfile,model';
import { getProfileService } from './services/getProfile.service';
import type { RootStackParamList } from '@/navigation/Navigations';
import { CurrentSubscriptionCard } from '@/components/subscription/CurrentSubscriptionCard';

const activityLabels: Record<UserProfile['activityLevel'], string> = {
  SEDENTARY: 'Ít vận động',
  LIGHTLY_ACTIVE: 'Vận động nhẹ',
  MODERATELY_ACTIVE: 'Vận động vừa',
  VERY_ACTIVE: 'Vận động nhiều',
};
const goalLabels: Record<UserProfile['goal'], string> = {
  LOSE_WEIGHT: 'Giảm cân',
  MAINTAIN: 'Giữ dáng',
  GAIN_WEIGHT: 'Tăng cân',
};
const genderLabels: Record<UserProfile['gender'], string> = {
  MALE: 'Nam',
  FEMALE: 'Nữ',
  OTHER: 'Khác',
};

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const logout = useAuthStore((state) => state.logout);
  const [data, setData] = useState<UserResponse>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>();

  const loadProfile = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(undefined);
    try {
      setData(await getProfileService());
    } catch {
      setError('Chưa thể tải hồ sơ của bạn.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile])
  );

  if (loading && !data)
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#EEF1E2]">
        <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />
        <ActivityIndicator color={COLORS.primary} />
        <Text className="mt-3 font-beVietnamPro text-sm text-textSecondary">
          Đang chuẩn bị hồ sơ...
        </Text>
      </SafeAreaView>
    );

  if (error && !data)
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-[#EEF1E2] px-8">
        <MaterialCommunityIcons name="cloud-alert-outline" size={38} color={COLORS.textSecondary} />
        <Text className="mt-4 text-center font-plusJakartaBold text-xl text-text">
          Hồ sơ đang tạm nghỉ
        </Text>
        <Text className="mt-2 text-center font-beVietnamPro text-sm leading-5 text-textSecondary">
          {error}
        </Text>
        <Pressable onPress={() => loadProfile()} className="mt-6 rounded-full bg-primary px-6 py-3">
          <Text className="font-beVietnamProBold text-white">Thử lại</Text>
        </Pressable>
        <Pressable
          onPress={logout}
          className="mt-6 flex-row items-center justify-between rounded-full bg-[#F7E9E3] py-2 pl-5 pr-2"
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <Text className="font-beVietnamProBold text-[#A64E43]">Đăng xuất</Text>
          <View className="h-10 w-10 items-center justify-center rounded-full bg-white">
            <MaterialCommunityIcons name="logout" size={19} color="#A64E43" />
          </View>
        </Pressable>
      </SafeAreaView>
    );

  const profile = data!.userProfile;
  const fullName =
    `${profile?.lastName ?? ''} ${profile?.firstName ?? ''}`.trim() || data!.username;
  const initials =
    `${profile?.lastName?.[0] ?? ''}${profile?.firstName?.[0] ?? data!.username[0]}`.toUpperCase();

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
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 130 }}>
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-beVietnamProMedium text-xs uppercase tracking-[2px] text-primary">
              Hồ sơ của tôi
            </Text>
            <Text className="mt-2 font-plusJakartaBold text-[30px] text-text">
              Chào, {profile?.firstName || data!.username}
            </Text>
          </View>
          <View className="flex-row gap-3">
            <Pressable
            accessibilityLabel="Nâng cấp tài khoản"
            className="h-11 w-11 items-center justify-center rounded-full bg-secondary/20"
            onPress={() => navigation.navigate('Subcription')}
            >
            <FontAwesome6 name="crown" size={21} color="#ecd453" />
          </Pressable>
          <Pressable
            accessibilityLabel="Cài đặt"
            className="h-11 w-11 items-center justify-center rounded-full bg-white">
            <MaterialCommunityIcons name="cog-outline" size={21} color={COLORS.text} />
          </Pressable>
          </View>
        </View>

        <View
          className="mt-8 rounded-[36px] bg-[#DCE5C7] p-[5px]"
          style={{
            shadowColor: '#758451',
            shadowOffset: { width: 0, height: 18 },
            shadowOpacity: 0.12,
            shadowRadius: 28,
            elevation: 5,
          }}>
          <View className="rounded-[31px] bg-primary p-6">
            <View className="flex-row items-center">
              <View className="h-16 w-16 items-center justify-center rounded-[24px] bg-white/20">
                <Text className="font-plusJakartaBold text-xl text-white">{initials}</Text>
              </View>
              <View className="ml-4 flex-1">
                <Text className="font-plusJakartaBold text-xl text-white">{fullName}</Text>
                <Text className="mt-1 font-beVietnamPro text-sm text-white/75">
                  {profile?.occupation || data!.email}
                </Text>
              </View>
            </View>
            <View className="mt-6 h-[1px] bg-white/20" />
            <View className="mt-5 flex-row justify-between">
              <HeroMetric value={`${profile?.weightKg ?? '—'}`} unit="kg" label="Hiện tại" />
              <HeroMetric value={`${profile?.targetWeightKg ?? '—'}`} unit="kg" label="Mục tiêu" />
              <HeroMetric
                value={`${Math.round(profile?.baseTargetCalorie ?? 0) || '—'}`}
                unit="kcal"
                label="Mục calo"
              />
            </View>
          </View>
        </View>

        {data!.role !== 'GUEST' ? (
          <CurrentSubscriptionCard onBrowsePlans={() => navigation.navigate('Subcription')} />
        ) : null}

        {data!.role === 'GUEST' ? (
          <View className="mt-5 rounded-[32px] bg-[#DDE5C8] p-[5px]">
            <View className="rounded-[27px] bg-white p-5">
              <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#EAF0DD]">
                <MaterialCommunityIcons
                  name="shield-key-outline"
                  size={21}
                  color={COLORS.primary}
                />
              </View>
              <Text className="mt-4 font-plusJakartaBold text-xl text-text">
                Giữ hành trình này an toàn
              </Text>
              <Text className="mt-2 font-beVietnamPro text-sm leading-5 text-textSecondary">
                Tạo tài khoản để dùng Genifit trên thiết bị khác. Hồ sơ và tiến trình hiện tại được
                giữ nguyên.
              </Text>
              <Pressable
                onPress={() => navigation.navigate('UpgradeGuest')}
                className="mt-5 flex-row items-center justify-between rounded-full bg-primary py-2 pl-5 pr-2"
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
                <Text className="font-beVietnamProBold text-white">Nâng cấp tài khoản</Text>
                <View className="h-10 w-10 items-center justify-center rounded-full bg-white/20">
                  <MaterialCommunityIcons name="arrow-right" size={19} color="#FFF" />
                </View>
              </Pressable>
            </View>
          </View>
        ) : null}

        <Text className="mb-4 mt-9 font-plusJakartaBold text-xl text-text">Chỉ số cơ thể</Text>
        <View className="flex-row gap-3">
          <InfoBlock
            icon="human-male-height"
            label="Chiều cao"
            value={`${profile?.heightCm ?? '—'} cm`}
          />
          <InfoBlock
            icon="cake-variant-outline"
            label="Tuổi"
            value={`${profile?.age ?? '—'} tuổi`}
          />
        </View>
        <View className="mt-3 flex-row gap-3">
          <InfoBlock
            icon="gender-male-female"
            label="Giới tính"
            value={profile ? genderLabels[profile.gender] : '—'}
          />
          <InfoBlock
            icon="calendar-outline"
            label="Ngày sinh"
            value={profile?.dateOfBirth ?? '—'}
          />
        </View>

        <Text className="mb-4 mt-9 font-plusJakartaBold text-xl text-text">Kế hoạch của bạn</Text>
        <View className="rounded-[30px] bg-white p-5">
          <DetailRow
            icon="flag-outline"
            label="Mục tiêu"
            value={profile ? goalLabels[profile.goal] : '—'}
          />
          <View className="my-4 h-[1px] bg-[#E8ECDE]" />
          <DetailRow
            icon="run"
            label="Nhịp độ vận động"
            value={profile ? activityLabels[profile.activityLevel] : '—'}
          />
          <View className="my-4 h-[1px] bg-[#E8ECDE]" />
          <DetailRow
            icon="briefcase-outline"
            label="Công việc"
            value={profile?.occupation ?? '—'}
          />
        </View>

        <Pressable
          onPress={logout}
          className="mt-6 flex-row items-center justify-between rounded-full bg-[#F7E9E3] py-2 pl-5 pr-2"
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <Text className="font-beVietnamProBold text-[#A64E43]">Đăng xuất</Text>
          <View className="h-10 w-10 items-center justify-center rounded-full bg-white">
            <MaterialCommunityIcons name="logout" size={19} color="#A64E43" />
          </View>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

const HeroMetric = ({ value, unit, label }: { value: string; unit: string; label: string }) => (
  <View>
    <Text className="font-plusJakartaBold text-xl text-white">
      {value}
      <Text className="font-beVietnamPro text-xs text-white/70"> {unit}</Text>
    </Text>
    <Text className="mt-1 font-beVietnamPro text-xs text-white/65">{label}</Text>
  </View>
);
const InfoBlock = ({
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
const DetailRow = ({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) => (
  <View className="flex-row items-center">
    <MaterialCommunityIcons name={icon} size={20} color={COLORS.primary} />
    <Text className="ml-3 flex-1 font-beVietnamPro text-sm text-textSecondary">{label}</Text>
    <Text className="max-w-[48%] text-right font-beVietnamProBold text-sm text-text">{value}</Text>
  </View>
);

export default ProfileScreen;
