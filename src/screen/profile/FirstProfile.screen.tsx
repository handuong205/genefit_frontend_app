import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Slider from '@react-native-community/slider';
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/useAuthStore';
import { COLORS } from '@/theme/colors.theme';
import type { ActivityLevel, Gender, Goal, UserProfileRequest } from './models/createFirstProfile.model';
import { createFirstProfileService } from './services/createFirstProfile.service';

LocaleConfig.locales.vi = {
  monthNames: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'],
  monthNamesShort: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
  dayNames: ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'],
  dayNamesShort: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
  today: 'Hôm nay',
};
LocaleConfig.defaultLocale = 'vi';

interface SurveyForm {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender?: Gender;
  heightCm: number;
  weightKg: number;
  occupation: string;
  activityLevel?: ActivityLevel;
  goal?: Goal;
  targetWeightKg: string;
  targetDate: string;
  medicalConditions: string[];
  allergies: string[];
  customMedicalCondition: string;
  customAllergy: string;
}

interface Choice<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
}

const activities: Choice<ActivityLevel>[] = [
  { value: 'SEDENTARY', label: 'Ít vận động', description: 'Chủ yếu ngồi làm việc, học tập và hầu như không tập luyện.', icon: 'chair-rolling' },
  { value: 'LIGHTLY_ACTIVE', label: 'Vận động nhẹ', description: 'Đi bộ thường xuyên hoặc tập nhẹ 1–3 buổi mỗi tuần.', icon: 'walk' },
  { value: 'MODERATELY_ACTIVE', label: 'Vận động vừa', description: 'Di chuyển nhiều hoặc tập luyện 3–5 ngày mỗi tuần.', icon: 'run' },
  { value: 'VERY_ACTIVE', label: 'Vận động nhiều', description: 'Lao động thể chất hoặc tập cường độ cao gần như mỗi ngày.', icon: 'weight-lifter' },
];

const goals: Choice<Goal>[] = [
  { value: 'LOSE_WEIGHT', label: 'Giảm cân', description: 'Nhẹ nhàng hơn', icon: 'trending-down' },
  { value: 'MAINTAIN', label: 'Duy trì', description: 'Giữ nhịp ổn định', icon: 'approximately-equal' },
  { value: 'GAIN_WEIGHT', label: 'Tăng cân', description: 'Khỏe và đầy đặn', icon: 'trending-up' },
];

const medicalOptions = ['Dạ dày', 'Huyết áp', 'Tiểu đường', 'Tim mạch'];
const allergyOptions = ['Hải sản', 'Đậu phộng', 'Sữa bò', 'Gluten'];
const stepMeta = [
  { eyebrow: 'Làm quen', title: 'Chào bạn! Để Genifit có thể đồng hành tốt nhất, chúng ta làm quen nhé.' },
  { eyebrow: 'Hiện trạng cơ thể', title: 'Hãy cho Genifit biết một chút về vóc dáng hiện tại của bạn nhé!' },
  { eyebrow: 'Thói quen sinh hoạt', title: 'Một ngày bình thường của bạn diễn ra như thế nào?' },
  { eyebrow: 'Thiết lập mục tiêu', title: 'Mình cùng chốt một đích đến vừa sức nhé.' },
  { eyebrow: 'An toàn sức khỏe', title: 'Những lưu ý nhỏ giúp Genifit gợi ý thực đơn an toàn hơn.' },
];
const shellShadow = { shadowColor: '#758451', shadowOffset: { width: 0, height: 18 }, shadowOpacity: 0.1, shadowRadius: 28, elevation: 4 };

const toLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const calculateAge = (date: string) => {
  const birth = new Date(`${date}T00:00:00`);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (today.getMonth() < birth.getMonth() || (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())) age -= 1;
  return age;
};

const Field = ({ label, containerClassName = '', ...props }: { label: string; containerClassName?: string } & React.ComponentProps<typeof TextInput>) => (
  <View className={`gap-2 ${containerClassName}`}>
    <Text className="px-1 font-beVietnamProMedium text-sm text-textSecondary">{label}</Text>
    <View className="rounded-[23px] bg-[#DDE6C8] p-[2px]">
      <TextInput {...props} className="min-h-[56px] rounded-[21px] bg-white px-4 font-beVietnamPro text-[15px] text-text" placeholderTextColor="#9AA28F" />
    </View>
  </View>
);

const FirstProfileScreen = () => {
  const setNeedsOnboarding = useAuthStore((state) => state.setNeedsOnboarding);
  const [step, setStep] = useState(0);
  const [picker, setPicker] = useState<'birth' | 'target' | null>(null);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const fade = useRef(new Animated.Value(1)).current;
  const tomorrow = useMemo(() => { const value = new Date(); value.setDate(value.getDate() + 1); return toLocalDate(value); }, []);
  const today = useMemo(() => toLocalDate(new Date()), []);
  const [form, setForm] = useState<SurveyForm>({
    firstName: '', lastName: '', dateOfBirth: '', heightCm: 165, weightKg: 60, occupation: '',
    targetWeightKg: '', targetDate: '', medicalConditions: [], allergies: [], customMedicalCondition: '', customAllergy: '',
  });

  const update = <K extends keyof SurveyForm>(key: K, value: SurveyForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(undefined);
  };

  const toggleItem = (key: 'medicalConditions' | 'allergies', value: string) => {
    update(key, form[key].includes(value) ? form[key].filter((item) => item !== value) : [...form[key], value]);
  };

  const validate = () => {
    if (step === 0 && (!form.firstName.trim() || !form.lastName.trim())) return 'Hãy nhập đầy đủ họ và tên của bạn.';
    if (step === 0 && (!form.gender || !form.dateOfBirth)) return 'Hãy chọn giới tính và ngày sinh.';
    if (step === 2 && !form.occupation.trim()) return 'Hãy cho Genifit biết công việc hiện tại của bạn.';
    if (step === 2 && !form.activityLevel) return 'Hãy chọn mức độ vận động gần với bạn nhất.';
    if (step === 3 && !form.goal) return 'Hãy chọn mục tiêu sức khỏe của bạn.';
    if (step === 3 && form.goal !== 'MAINTAIN') {
      const target = Number(form.targetWeightKg);
      if (!Number.isFinite(target) || target < 30 || target > 250) return 'Cân nặng mục tiêu cần nằm trong khoảng 30–250 kg.';
      if (form.goal === 'LOSE_WEIGHT' && target >= form.weightKg) return 'Mục tiêu giảm cân phải thấp hơn cân nặng hiện tại.';
      if (form.goal === 'GAIN_WEIGHT' && target <= form.weightKg) return 'Mục tiêu tăng cân phải cao hơn cân nặng hiện tại.';
    }
    if (step === 3 && (!form.targetDate || form.targetDate < tomorrow)) return 'Hãy chọn một ngày hoàn thành trong tương lai.';
    return undefined;
  };

  const changeStep = (next: number) => {
    Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }).start(() => {
      setStep(next);
      Animated.spring(fade, { toValue: 1, damping: 18, stiffness: 150, useNativeDriver: true }).start();
    });
  };

  const continueSurvey = async () => {
    const validationError = validate();
    if (validationError) { setError(validationError); return; }
    if (step < 4) { changeStep(step + 1); return; }

    const medicalConditions = [...form.medicalConditions, form.customMedicalCondition.trim()].filter(Boolean);
    const allergies = [...form.allergies, form.customAllergy.trim()].filter(Boolean);
    const payload: UserProfileRequest = {
      firstName: form.firstName.trim(), lastName: form.lastName.trim(), dateOfBirth: form.dateOfBirth,
      age: calculateAge(form.dateOfBirth), gender: form.gender!, heightCm: form.heightCm, weightKg: form.weightKg,
      occupation: form.occupation.trim(), activityLevel: form.activityLevel!, goal: form.goal!,
      targetDate: form.targetDate, medicalConditions, allergies,
      ...(form.goal !== 'MAINTAIN' ? { targetWeightKg: Number(form.targetWeightKg) } : {}),
    };
    try {
      setSubmitting(true);
      await createFirstProfileService(payload);
      setNeedsOnboarding(false);
    } catch (requestError) {
      setError(typeof requestError === 'object' && requestError && 'message' in requestError ? String(requestError.message) : 'Chưa thể lưu hồ sơ. Hãy thử lại.');
    } finally { setSubmitting(false); }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#EEF1E2]">
      <StatusBar barStyle="dark-content" backgroundColor="#EEF1E2" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28 }}>
          <View className="flex-row items-center justify-between pt-3">
            <Pressable accessibilityLabel="Quay lại" disabled={step === 0 || submitting} onPress={() => changeStep(step - 1)} className={`h-11 w-11 items-center justify-center rounded-full bg-white ${step ? '' : 'opacity-0'}`}>
              <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
            </Pressable>
            <Text className="font-beVietnamProMedium text-sm tracking-[2px] text-textSecondary">THIẾT LẬP HỒ SƠ</Text>
            <Text className="w-11 text-right font-plusJakartaSans text-sm text-primary">{step + 1}/5</Text>
          </View>
          <View className="mt-7 flex-row gap-2">{stepMeta.map((_, index) => <View key={index} className={`h-[5px] flex-1 rounded-full ${index <= step ? 'bg-primary' : 'bg-white'}`} />)}</View>

          <Animated.View style={{ opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }} className="pt-9">
            <Text className="font-beVietnamProMedium text-xs uppercase tracking-[2px] text-primary">{stepMeta[step].eyebrow}</Text>
            <Text className="mt-3 font-plusJakartaSans text-[27px] leading-[35px] text-text">{stepMeta[step].title}</Text>
            <View className="mt-8 rounded-[34px] bg-[#DDE5C8] p-[5px]" style={shellShadow}>
              <View className="rounded-[29px] bg-[#F9FAF4] p-5">
                {step === 0 && <IntroStep form={form} update={update} openBirthPicker={() => setPicker('birth')} />}
                {step === 1 && <BodyStep form={form} update={update} />}
                {step === 2 && <LifestyleStep form={form} update={update} />}
                {step === 3 && <GoalStep form={form} update={update} openTargetPicker={() => setPicker('target')} />}
                {step === 4 && <HealthStep form={form} update={update} toggleItem={toggleItem} />}
              </View>
            </View>
            {error && <View className="mt-4 flex-row rounded-[20px] bg-[#FCE9E3] px-4 py-3"><MaterialCommunityIcons name="alert-circle-outline" size={20} color="#B95649" /><Text className="ml-2 flex-1 font-beVietnamPro text-sm leading-5 text-[#A74B40]">{error}</Text></View>}
          </Animated.View>

          <Pressable accessibilityRole="button" disabled={submitting} onPress={continueSurvey} className={`mt-7 flex-row items-center justify-between rounded-full py-2 pl-6 pr-2 ${submitting ? 'bg-[#B6C79C]' : 'bg-primary'}`} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <Text className="font-plusJakartaBold text-base text-white">{step === 4 ? 'Hoàn tất hồ sơ' : 'Tiếp tục'}</Text>
            <View className="h-11 w-11 items-center justify-center rounded-full bg-white/20">{submitting ? <ActivityIndicator color="#FFF" /> : <MaterialCommunityIcons name="arrow-right" size={20} color="#FFF" />}</View>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <DatePickerModal
        visible={picker !== null}
        kind={picker ?? 'birth'}
        value={picker === 'target' ? form.targetDate : form.dateOfBirth}
        minDate={picker === 'target' ? tomorrow : undefined}
        maxDate={picker === 'birth' ? today : undefined}
        onClose={() => setPicker(null)}
        onSelect={(value) => { update(picker === 'target' ? 'targetDate' : 'dateOfBirth', value); setPicker(null); }}
      />
    </SafeAreaView>
  );
};

const IntroStep = ({ form, update, openBirthPicker }: { form: SurveyForm; update: <K extends keyof SurveyForm>(key: K, value: SurveyForm[K]) => void; openBirthPicker: () => void }) => (
  <View className="gap-7">
    <View className="gap-3">
      <Text className="font-plusJakartaSans text-[17px] text-text">Bạn tên là gì?</Text>
      <View className="flex-row gap-3"><Field label="Họ & tên đệm" containerClassName="flex-1" value={form.lastName} onChangeText={(value) => update('lastName', value)} placeholder="Nguyễn Minh" /><Field label="Tên" containerClassName="flex-1" value={form.firstName} onChangeText={(value) => update('firstName', value)} placeholder="An" /></View>
    </View>
    <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] text-text">Giới tính của bạn là gì?</Text><View className="flex-row gap-3">{([{ value: 'MALE', label: 'Nam', icon: 'gender-male' }, { value: 'FEMALE', label: 'Nữ', icon: 'gender-female' }] as Choice<Gender>[]).map((item) => <ChoiceButton key={item.value} selected={form.gender === item.value} label={item.label} icon={item.icon} onPress={() => update('gender', item.value)} />)}</View></View>
    <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] text-text">Bạn sinh ngày nào?</Text><DateButton value={form.dateOfBirth} placeholder="Chọn ngày sinh" onPress={openBirthPicker} /></View>
  </View>
);

const BodyStep = ({ form, update }: { form: SurveyForm; update: <K extends keyof SurveyForm>(key: K, value: SurveyForm[K]) => void }) => (
  <View className="gap-8"><MetricSlider label="Chiều cao" value={form.heightCm} unit="cm" min={120} max={220} onChange={(value) => update('heightCm', Math.round(value))} /><MetricSlider label="Cân nặng hiện tại" value={form.weightKg} unit="kg" min={30} max={200} onChange={(value) => update('weightKg', Math.round(value))} /></View>
);

const LifestyleStep = ({ form, update }: { form: SurveyForm; update: <K extends keyof SurveyForm>(key: K, value: SurveyForm[K]) => void }) => (
  <View className="gap-7">
    <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] text-text">Công việc hiện tại của bạn là gì?</Text><Field label="Nghề nghiệp" value={form.occupation} onChangeText={(value) => update('occupation', value)} placeholder="Ví dụ: Sinh viên, Dân văn phòng..." /></View>
    <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] leading-6 text-text">Mức độ vận động hàng ngày của bạn như thế nào?</Text>{activities.map((item) => <ActivityCard key={item.value} item={item} selected={form.activityLevel === item.value} onPress={() => update('activityLevel', item.value)} />)}</View>
  </View>
);

const GoalStep = ({ form, update, openTargetPicker }: { form: SurveyForm; update: <K extends keyof SurveyForm>(key: K, value: SurveyForm[K]) => void; openTargetPicker: () => void }) => (
  <View className="gap-7">
    <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] leading-6 text-text">Mục tiêu sức khỏe lớn nhất lúc này của bạn là gì?</Text><View className="flex-row gap-2">{goals.map((item) => { const selected = form.goal === item.value; return <Pressable key={item.value} onPress={() => update('goal', item.value)} className={`min-h-[132px] flex-1 items-center justify-center rounded-[22px] px-2 ${selected ? 'bg-primary' : 'bg-white'}`} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}><View className={`h-11 w-11 items-center justify-center rounded-full ${selected ? 'bg-white/15' : 'bg-[#EDF1E5]'}`}><MaterialCommunityIcons name={item.icon!} size={22} color={selected ? '#FFF' : COLORS.primary} /></View><Text className={`mt-3 text-center font-plusJakartaBold text-sm ${selected ? 'text-white' : 'text-text'}`}>{item.label}</Text><Text className={`mt-1 text-center font-beVietnamPro text-[10px] ${selected ? 'text-white/75' : 'text-textSecondary'}`}>{item.description}</Text></Pressable>; })}</View></View>
    {form.goal && form.goal !== 'MAINTAIN' && <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] leading-6 text-text">Bạn muốn đạt mức cân nặng bao nhiêu?</Text><View className="flex-row items-center rounded-[22px] bg-white px-4"><TextInput value={form.targetWeightKg} onChangeText={(value) => update('targetWeightKg', value.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder={form.goal === 'LOSE_WEIGHT' ? `Nhỏ hơn ${form.weightKg}` : `Lớn hơn ${form.weightKg}`} placeholderTextColor="#9AA28F" className="min-h-[58px] flex-1 font-plusJakartaSans text-xl text-text" /><Text className="font-beVietnamProBold text-textSecondary">kg</Text></View></View>}
    <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] leading-6 text-text">Bạn dự định hoàn thành mục tiêu này vào khi nào?</Text><DateButton value={form.targetDate} placeholder="Chọn ngày hoàn thành" onPress={openTargetPicker} /></View>
  </View>
);

const HealthStep = ({ form, update, toggleItem }: { form: SurveyForm; update: <K extends keyof SurveyForm>(key: K, value: SurveyForm[K]) => void; toggleItem: (key: 'medicalConditions' | 'allergies', value: string) => void }) => (
  <View className="gap-8">
    <MultiChoice title="Bạn có đang mắc bệnh lý nào cần chú ý không?" options={medicalOptions} selected={form.medicalConditions} customValue={form.customMedicalCondition} customPlaceholder="Bệnh lý khác (nếu có)" onToggle={(value) => toggleItem('medicalConditions', value)} onCustomChange={(value) => update('customMedicalCondition', value)} />
    <MultiChoice title="Bạn có bị dị ứng với loại thực phẩm nào không?" options={allergyOptions} selected={form.allergies} customValue={form.customAllergy} customPlaceholder="Dị ứng khác (nếu có)" onToggle={(value) => toggleItem('allergies', value)} onCustomChange={(value) => update('customAllergy', value)} />
  </View>
);

const ChoiceButton = ({ selected, label, icon, onPress }: { selected: boolean; label: string; icon?: keyof typeof MaterialCommunityIcons.glyphMap; onPress: () => void }) => <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} className={`flex-1 flex-row items-center justify-center rounded-[20px] py-4 ${selected ? 'bg-primary' : 'bg-white'}`} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}>{icon && <MaterialCommunityIcons name={icon} size={20} color={selected ? '#FFF' : COLORS.primary} />}<Text className={`ml-2 font-beVietnamProBold ${selected ? 'text-white' : 'text-text'}`}>{label}</Text></Pressable>;

const DateButton = ({ value, placeholder, onPress }: { value: string; placeholder: string; onPress: () => void }) => <Pressable onPress={onPress} className="flex-row items-center justify-between rounded-[22px] bg-white px-4 py-4"><Text className={`font-beVietnamPro ${value ? 'text-text' : 'text-[#9AA28F]'}`}>{value || placeholder}</Text><View className="h-9 w-9 items-center justify-center rounded-full bg-[#EEF1E6]"><MaterialCommunityIcons name="calendar-blank-outline" size={19} color={COLORS.primary} /></View></Pressable>;

const ActivityCard = ({ item, selected, onPress }: { item: Choice<ActivityLevel>; selected: boolean; onPress: () => void }) => <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} className={`flex-row items-center rounded-[24px] p-4 ${selected ? 'bg-[#E5EED2]' : 'bg-white'}`}><View className={`h-11 w-11 items-center justify-center rounded-[17px] ${selected ? 'bg-primary' : 'bg-[#EEF1E6]'}`}><MaterialCommunityIcons name={item.icon!} size={21} color={selected ? '#FFF' : COLORS.textSecondary} /></View><View className="ml-3 flex-1"><Text className="font-plusJakartaBold text-[15px] text-text">{item.label}</Text><Text className="mt-1 font-beVietnamPro text-xs leading-[18px] text-textSecondary">{item.description}</Text></View>{selected && <MaterialCommunityIcons name="check-circle" size={22} color={COLORS.primary} />}</Pressable>;

const MultiChoice = ({ title, options, selected, customValue, customPlaceholder, onToggle, onCustomChange }: { title: string; options: string[]; selected: string[]; customValue: string; customPlaceholder: string; onToggle: (value: string) => void; onCustomChange: (value: string) => void }) => (
  <View className="gap-3"><Text className="font-plusJakartaSans text-[17px] leading-6 text-text">{title}</Text><View className="flex-row flex-wrap gap-2">{options.map((item) => { const active = selected.includes(item); return <Pressable key={item} accessibilityRole="checkbox" accessibilityState={{ checked: active }} onPress={() => onToggle(item)} className={`flex-row items-center rounded-full px-4 py-3 ${active ? 'bg-primary' : 'bg-white'}`}><MaterialCommunityIcons name={active ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'} size={18} color={active ? '#FFF' : COLORS.textSecondary} /><Text className={`ml-2 font-beVietnamProMedium text-sm ${active ? 'text-white' : 'text-text'}`}>{item}</Text></Pressable>; })}</View><View className="rounded-[23px] bg-[#DDE6C8] p-[2px]"><TextInput value={customValue} onChangeText={onCustomChange} placeholder={customPlaceholder} placeholderTextColor="#9AA28F" className="min-h-[54px] rounded-[21px] bg-white px-4 font-beVietnamPro text-sm text-text" /></View></View>
);

const MetricSlider = ({ label, value, unit, min, max, onChange }: { label: string; value: number; unit: string; min: number; max: number; onChange: (value: number) => void }) => <View className="gap-3"><View className="flex-row items-end justify-between"><Text className="font-plusJakartaBold text-[17px] text-text">{label}</Text><Text className="font-plusJakartaBold text-2xl text-primary">{value}<Text className="font-beVietnamProMedium text-sm text-textSecondary"> {unit}</Text></Text></View><Slider accessibilityLabel={label} minimumValue={min} maximumValue={max} value={value} onValueChange={onChange} minimumTrackTintColor={COLORS.primary} maximumTrackTintColor="#DDE5CF" thumbTintColor={COLORS.primary} /><View className="flex-row justify-between"><Text className="font-beVietnamPro text-xs text-textSecondary">{min} {unit}</Text><Text className="font-beVietnamPro text-xs text-textSecondary">{max} {unit}</Text></View></View>;

const DatePickerModal = ({ visible, kind, value, minDate, maxDate, onClose, onSelect }: { visible: boolean; kind: 'birth' | 'target'; value: string; minDate?: string; maxDate?: string; onClose: () => void; onSelect: (value: string) => void }) => {
  const initialYear = value ? Number(value.slice(0, 4)) : kind === 'birth' ? 2000 : new Date().getFullYear();
  const [yearMode, setYearMode] = useState(kind === 'birth');
  const [displayYear, setDisplayYear] = useState(initialYear);
  const decadeStart = Math.floor(displayYear / 12) * 12;
  const years = Array.from({ length: 12 }, (_, index) => decadeStart + index);
  const current = value || `${displayYear}-${kind === 'birth' ? '01-01' : '12-31'}`;

  return <Modal visible={visible} transparent animationType="fade" onShow={() => { setDisplayYear(initialYear); setYearMode(kind === 'birth'); }} onRequestClose={onClose}><Pressable onPress={onClose} className="flex-1 justify-end bg-[#24281F]/35 px-4 pb-8"><Pressable className="rounded-[32px] bg-[#F9FAF4] p-4" onPress={(event) => event.stopPropagation()}><View className="mb-3 flex-row items-center justify-between px-2"><View><Text className="font-plusJakartaBold text-lg text-text">{kind === 'birth' ? 'Chọn ngày sinh' : 'Chọn ngày hoàn thành'}</Text>{kind === 'birth' && <Pressable onPress={() => setYearMode(!yearMode)} className="mt-1 flex-row items-center"><Text className="font-beVietnamProMedium text-sm text-primary">{yearMode ? 'Chọn nhanh năm sinh' : `Năm ${displayYear}`}</Text><MaterialCommunityIcons name="chevron-down" size={17} color={COLORS.primary} /></Pressable>}</View><Pressable accessibilityLabel="Đóng" onPress={onClose} className="h-10 w-10 items-center justify-center rounded-full bg-white"><MaterialCommunityIcons name="close" size={20} color={COLORS.text} /></Pressable></View>{yearMode ? <View><View className="mb-4 flex-row items-center justify-between px-2"><Pressable onPress={() => setDisplayYear(decadeStart - 12)} className="h-10 w-10 items-center justify-center rounded-full bg-white"><MaterialCommunityIcons name="chevron-left" size={21} color={COLORS.primary} /></Pressable><Text className="font-plusJakartaBold text-base text-text">{decadeStart} – {decadeStart + 11}</Text><Pressable onPress={() => setDisplayYear(decadeStart + 12)} className="h-10 w-10 items-center justify-center rounded-full bg-white"><MaterialCommunityIcons name="chevron-right" size={21} color={COLORS.primary} /></Pressable></View><View className="flex-row flex-wrap">{years.map((year) => { const disabled = year > new Date().getFullYear(); const selected = year === initialYear; return <Pressable key={year} disabled={disabled} onPress={() => { setDisplayYear(year); setYearMode(false); }} className={`m-[1.5%] w-[22%] items-center rounded-[17px] py-4 ${selected ? 'bg-primary' : 'bg-white'} ${disabled ? 'opacity-25' : ''}`}><Text className={`font-plusJakartaBold ${selected ? 'text-white' : 'text-text'}`}>{year}</Text></Pressable>; })}</View></View> : <Calendar key={`${displayYear}-${current}`} minDate={minDate} maxDate={maxDate} current={`${displayYear}-${current.slice(5)}`} markedDates={value ? { [value]: { selected: true, selectedColor: COLORS.primary } } : {}} onMonthChange={(month) => setDisplayYear(month.year)} onDayPress={(day) => onSelect(day.dateString)} theme={{ calendarBackground: '#F9FAF4', textSectionTitleColor: COLORS.textSecondary, selectedDayBackgroundColor: COLORS.primary, todayTextColor: COLORS.primary, dayTextColor: COLORS.text, arrowColor: COLORS.primary, monthTextColor: COLORS.text, textMonthFontFamily: 'PlusJakartaSans', textDayFontFamily: 'BeVietNamPro-Regular', textDayHeaderFontFamily: 'BeVietNamPro-Medium' }} />}</Pressable></Pressable></Modal>;
};

export default FirstProfileScreen;
