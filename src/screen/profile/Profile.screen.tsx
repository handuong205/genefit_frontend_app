import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/useAuthStore';
import { COLORS } from '@/theme/colors.theme';
import type { UserProfile, UserResponse } from './models/getUserProfile,model';
import type {
  ActivityLevel,
  Gender,
  Goal,
  UserProfileRequest,
} from './models/createFirstProfile.model';
import { getProfileService } from './services/getProfile.service';
import { updateAvatarService } from './services/updateAvatar.service';
import { updateProfileService } from './services/updateProfile.service';
import type { RootStackParamList } from '@/navigation/Navigations';
import { CurrentSubscriptionCard } from '@/components/subscription/CurrentSubscriptionCard';
import type { CurrentSubscription } from '@/screen/subscription/models/subscription.model';
import { getUserSubscriptionService } from '@/screen/subscription/services/getUserSubscription.service';
import { toAvatarImageUrl, uploadImageToCloudinary } from '@/services/cloudinary.service';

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

interface ProfileFormState {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  occupation: string;
  heightCm: string;
  weightKg: string;
  age: string;
  gender: Gender;
  goal: Goal;
  activityLevel: ActivityLevel;
  targetWeightKg: string;
  targetDate: string;
  medicalConditions: string;
  allergies: string;
}

const emptyProfileForm: ProfileFormState = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  occupation: '',
  heightCm: '',
  weightKg: '',
  age: '',
  gender: 'OTHER',
  goal: 'MAINTAIN',
  activityLevel: 'SEDENTARY',
  targetWeightKg: '',
  targetDate: '',
  medicalConditions: '',
  allergies: '',
};

const genderOptions: { value: Gender; label: string }[] = [
  { value: 'MALE', label: 'Nam' },
  { value: 'FEMALE', label: 'Nữ' },
  { value: 'OTHER', label: 'Khác' },
];

const goalOptions: { value: Goal; label: string }[] = [
  { value: 'LOSE_WEIGHT', label: 'Giảm cân' },
  { value: 'MAINTAIN', label: 'Duy trì' },
  { value: 'GAIN_WEIGHT', label: 'Tăng cân' },
];

const activityOptions: { value: ActivityLevel; label: string }[] = [
  { value: 'SEDENTARY', label: 'Ít vận động' },
  { value: 'LIGHTLY_ACTIVE', label: 'Vận động nhẹ' },
  { value: 'MODERATELY_ACTIVE', label: 'Vận động vừa' },
  { value: 'VERY_ACTIVE', label: 'Vận động nhiều' },
];

const toCsv = (items?: string[] | null) => items?.join(', ') ?? '';

const fromCsv = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const calculateAge = (date: string) => {
  const birth = new Date(`${date}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age -= 1;
  }
  return age;
};

const toProfileForm = (profile?: UserProfile | null): ProfileFormState => ({
  firstName: profile?.firstName ?? '',
  lastName: profile?.lastName ?? '',
  dateOfBirth: profile?.dateOfBirth ?? '',
  occupation: profile?.occupation ?? '',
  heightCm: profile?.heightCm?.toString() ?? '',
  weightKg: profile?.weightKg?.toString() ?? '',
  age: profile?.age?.toString() ?? '',
  gender: profile?.gender ?? 'OTHER',
  goal: profile?.goal ?? 'MAINTAIN',
  activityLevel: profile?.activityLevel ?? 'SEDENTARY',
  targetWeightKg: profile?.targetWeightKg?.toString() ?? '',
  targetDate: profile?.targetDate ?? '',
  medicalConditions: toCsv(profile?.medicalConditions),
  allergies: toCsv(profile?.allergies),
});

const toProfilePayload = (form: ProfileFormState): UserProfileRequest => {
  const age = form.dateOfBirth ? calculateAge(form.dateOfBirth) : Number(form.age);

  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    dateOfBirth: form.dateOfBirth,
    occupation: form.occupation.trim(),
    heightCm: Number(form.heightCm),
    weightKg: Number(form.weightKg),
    age,
    gender: form.gender,
    goal: form.goal,
    activityLevel: form.activityLevel,
    targetWeightKg: form.targetWeightKg ? Number(form.targetWeightKg) : undefined,
    targetDate: form.targetDate,
    medicalConditions: fromCsv(form.medicalConditions),
    allergies: fromCsv(form.allergies),
  };
};

const ProfileScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const logout = useAuthStore((state) => state.logout);
  const [data, setData] = useState<UserResponse>();
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState<CurrentSubscription>();
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>();
  const [profileForm, setProfileForm] = useState<ProfileFormState>(emptyProfileForm);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string>();
  const [avatarSaving, setAvatarSaving] = useState(false);

  const loadProfile = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(undefined);
    try {
      const profileResponse = await getProfileService();
      setData(profileResponse);

      if (profileResponse.role === 'GUEST') {
        setSubscription(undefined);
        return;
      }

      setSubscriptionLoading(true);
      try {
        setSubscription(await getUserSubscriptionService());
      } catch {
        setSubscription(undefined);
      }
    } catch {
      setError('Chưa thể tải hồ sơ của bạn.');
    } finally {
      setLoading(false);
      setSubscriptionLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile])
  );

  const openProfileModal = () => {
    setProfileForm(toProfileForm(data?.userProfile));
    setProfileError(undefined);
    setProfileModalVisible(true);
  };

  const updateProfileForm = <K extends keyof ProfileFormState>(
    field: K,
    value: ProfileFormState[K]
  ) => {
    setProfileForm((current) => ({ ...current, [field]: value }));
    setProfileError(undefined);
  };

  const handleSaveProfile = async () => {
    const payload = toProfilePayload(profileForm);

    if (
      !payload.firstName ||
      !payload.lastName ||
      !payload.dateOfBirth ||
      !payload.occupation ||
      !Number.isFinite(payload.heightCm) ||
      !Number.isFinite(payload.weightKg) ||
      !Number.isFinite(payload.age)
    ) {
      setProfileError('Vui lòng nhập đầy đủ thông tin bắt buộc.');
      return;
    }

    if (!payload.targetDate) {
      setProfileError('Vui lòng chọn ngày mục tiêu.');
      return;
    }

    try {
      setProfileSaving(true);
      const updatedProfile = await updateProfileService(payload);
      setData((current) =>
        current
          ? {
              ...current,
              userProfile: {
                ...(current.userProfile ?? updatedProfile),
                ...updatedProfile,
              },
            }
          : current
      );
      setProfileModalVisible(false);
      Alert.alert('Thành công', 'Hồ sơ đã được cập nhật.');
    } catch (requestError) {
      const message =
        typeof requestError === 'object' && requestError && 'message' in requestError
          ? String(requestError.message)
          : 'Không thể cập nhật hồ sơ. Vui lòng kiểm tra lại thông tin.';
      setProfileError(message);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangeAvatar = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Cần quyền truy cập ảnh', 'Vui lòng cho phép Genefit truy cập thư viện ảnh.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });

      if (result.canceled || !result.assets[0]) return;

      setAvatarSaving(true);
      const uploadResponse = await uploadImageToCloudinary(
        {
          uri: result.assets[0].uri,
          fileName: result.assets[0].fileName,
          type: result.assets[0].mimeType,
          fileSize: result.assets[0].fileSize,
        },
        {
          folder: 'genefit/avatars',
          tags: ['genefit', 'avatar'],
          maxSizeInMB: 5,
        }
      );
      const avatarUrl = toAvatarImageUrl(uploadResponse);
      const savedAvatarUrl = await updateAvatarService(avatarUrl);

      setData((current) =>
        current
          ? {
              ...current,
              userProfile: current.userProfile
                ? { ...current.userProfile, avatarUrl: savedAvatarUrl }
                : current.userProfile,
            }
          : current
      );
      Alert.alert('Thành công', 'Avatar đã được cập nhật.');
    } catch (requestError) {
      const message =
        typeof requestError === 'object' && requestError && 'message' in requestError
          ? String(requestError.message)
          : 'Không thể cập nhật avatar. Vui lòng thử lại.';
      Alert.alert('Cập nhật avatar thất bại', message);
    } finally {
      setAvatarSaving(false);
    }
  };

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
  const avatarUrl = profile?.avatarUrl;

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
              onPress={() => navigation.navigate('Subcription')}>
              <FontAwesome6 name="crown" size={21} color="#ecd453" />
            </Pressable>
            <Pressable
              accessibilityLabel="Chỉnh sửa hồ sơ"
              className="h-11 w-11 items-center justify-center rounded-full bg-white"
              onPress={openProfileModal}>
              <MaterialCommunityIcons name="account-edit-outline" size={21} color={COLORS.text} />
            </Pressable>
            <Pressable
              accessibilityLabel="Đổi mật khẩu"
              className="h-11 w-11 items-center justify-center rounded-full bg-white"
              onPress={() => navigation.navigate('ChangePassword')}>
              <MaterialCommunityIcons name="lock-outline" size={21} color={COLORS.text} />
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
              <Pressable
                accessibilityLabel="Cập nhật avatar"
                disabled={avatarSaving}
                onPress={handleChangeAvatar}
                className="h-16 w-16 items-center justify-center overflow-hidden rounded-[24px] bg-white/20">
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} className="h-full w-full" resizeMode="cover" />
                ) : (
                  <Text className="font-plusJakartaBold text-xl text-white">{initials}</Text>
                )}
                <View className="absolute inset-x-0 bottom-0 h-6 items-center justify-center bg-black/35">
                  {avatarSaving ? (
                    <ActivityIndicator size="small" color="#FFF" />
                  ) : (
                    <MaterialCommunityIcons name="camera-outline" size={15} color="#FFF" />
                  )}
                </View>
              </Pressable>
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
          <CurrentSubscriptionCard
            currentSubscription={subscription}
            loading={subscriptionLoading}
            onBrowsePlans={() => navigation.navigate('Subcription')}
            onSubscriptionChange={() => loadProfile(true)}
          />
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
      <ProfileEditModal
        form={profileForm}
        visible={profileModalVisible}
        saving={profileSaving}
        error={profileError}
        onChange={updateProfileForm}
        onClose={() => {
          if (!profileSaving) setProfileModalVisible(false);
        }}
        onSubmit={handleSaveProfile}
      />
    </SafeAreaView>
  );
};

interface ProfileEditModalProps {
  form: ProfileFormState;
  visible: boolean;
  saving: boolean;
  error?: string;
  onChange: <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const ProfileEditModal = ({
  form,
  visible,
  saving,
  error,
  onChange,
  onClose,
  onSubmit,
}: ProfileEditModalProps) => (
  <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 justify-end bg-[#24281F]/40">
      <Pressable className="flex-1" onPress={onClose} />
      <View className="max-h-[88%] rounded-t-[34px] bg-[#F9FAF4] px-5 pb-8 pt-4">
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Text className="font-beVietnamProMedium text-xs uppercase tracking-[2px] text-primary">
              Chỉnh sửa hồ sơ
            </Text>
            <Text className="mt-1 font-plusJakartaBold text-2xl text-text">Thông tin sức khỏe</Text>
          </View>
          <Pressable
            accessibilityLabel="Đóng"
            disabled={saving}
            onPress={onClose}
            className="h-11 w-11 items-center justify-center rounded-full bg-white">
            <MaterialCommunityIcons name="close" size={21} color={COLORS.text} />
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 12 }}>
          <View className="flex-row gap-3">
            <ProfileField
              label="Họ"
              value={form.lastName}
              onChangeText={(value) => onChange('lastName', value)}
              containerClassName="flex-1"
            />
            <ProfileField
              label="Tên"
              value={form.firstName}
              onChangeText={(value) => onChange('firstName', value)}
              containerClassName="flex-1"
            />
          </View>

          <ProfileField
            label="Nghề nghiệp"
            value={form.occupation}
            onChangeText={(value) => onChange('occupation', value)}
            containerClassName="mt-4"
          />

          <View className="mt-4 flex-row gap-3">
            <ProfileField
              label="Ngày sinh"
              value={form.dateOfBirth}
              onChangeText={(value) => onChange('dateOfBirth', value)}
              placeholder="YYYY-MM-DD"
              containerClassName="flex-1"
            />
            <ProfileField
              label="Ngày mục tiêu"
              value={form.targetDate}
              onChangeText={(value) => onChange('targetDate', value)}
              placeholder="YYYY-MM-DD"
              containerClassName="flex-1"
            />
          </View>

          <View className="mt-4 flex-row gap-3">
            <ProfileField
              label="Chiều cao"
              value={form.heightCm}
              onChangeText={(value) => onChange('heightCm', value.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              suffix="cm"
              containerClassName="flex-1"
            />
            <ProfileField
              label="Cân nặng"
              value={form.weightKg}
              onChangeText={(value) => onChange('weightKg', value.replace(/[^0-9.]/g, ''))}
              keyboardType="decimal-pad"
              suffix="kg"
              containerClassName="flex-1"
            />
          </View>

          <ProfileField
            label="Cân nặng mục tiêu"
            value={form.targetWeightKg}
            onChangeText={(value) => onChange('targetWeightKg', value.replace(/[^0-9.]/g, ''))}
            keyboardType="decimal-pad"
            suffix="kg"
            containerClassName="mt-4"
          />

          <OptionGroup
            label="Giới tính"
            value={form.gender}
            options={genderOptions}
            onChange={(value) => onChange('gender', value)}
          />
          <OptionGroup
            label="Mục tiêu"
            value={form.goal}
            options={goalOptions}
            onChange={(value) => onChange('goal', value)}
          />
          <OptionGroup
            label="Mức độ vận động"
            value={form.activityLevel}
            options={activityOptions}
            onChange={(value) => onChange('activityLevel', value)}
          />

          <ProfileField
            label="Tình trạng sức khỏe"
            value={form.medicalConditions}
            onChangeText={(value) => onChange('medicalConditions', value)}
            placeholder="Ví dụ: Tiểu đường, huyết áp cao"
            containerClassName="mt-4"
          />
          <ProfileField
            label="Dị ứng"
            value={form.allergies}
            onChangeText={(value) => onChange('allergies', value)}
            placeholder="Ví dụ: Hải sản, sữa, đậu phộng"
            containerClassName="mt-4"
          />

          {error ? (
            <View className="mt-4 flex-row rounded-[20px] bg-[#FCE9E3] px-4 py-3">
              <MaterialCommunityIcons name="alert-circle-outline" size={20} color="#B95649" />
              <Text className="ml-2 flex-1 font-beVietnamPro text-sm leading-5 text-[#A74B40]">
                {error}
              </Text>
            </View>
          ) : null}
        </ScrollView>

        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={onSubmit}
          className={`mt-3 flex-row items-center justify-between rounded-full py-2 pl-6 pr-2 ${
            saving ? 'bg-[#B6C79C]' : 'bg-primary'
          }`}
          style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
          <Text className="font-plusJakartaBold text-base text-white">Lưu hồ sơ</Text>
          <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">
            {saving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <MaterialCommunityIcons name="content-save-outline" size={20} color="#FFF" />
            )}
          </View>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  </Modal>
);

const ProfileField = ({
  label,
  suffix,
  containerClassName = '',
  ...props
}: {
  label: string;
  suffix?: string;
  containerClassName?: string;
} & React.ComponentProps<typeof TextInput>) => (
  <View className={containerClassName}>
    <Text className="mb-2 px-1 font-beVietnamProMedium text-sm text-textSecondary">{label}</Text>
    <View className="flex-row items-center rounded-[22px] bg-white px-4">
      <TextInput
        {...props}
        className="min-h-[54px] flex-1 font-beVietnamPro text-[15px] text-text"
        placeholderTextColor="#9AA28F"
      />
      {suffix ? <Text className="font-beVietnamProBold text-textSecondary">{suffix}</Text> : null}
    </View>
  </View>
);

const OptionGroup = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) => (
  <View className="mt-4">
    <Text className="mb-2 px-1 font-beVietnamProMedium text-sm text-textSecondary">{label}</Text>
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={`rounded-full px-4 py-3 ${selected ? 'bg-primary' : 'bg-white'}`}>
            <Text
              className={`font-beVietnamProBold text-sm ${selected ? 'text-white' : 'text-text'}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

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
