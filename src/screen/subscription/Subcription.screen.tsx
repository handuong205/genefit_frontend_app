import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CurrentSubscriptionCard } from '@/components/subscription/CurrentSubscriptionCard';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import PlanDetailModal from '@/components/subscription/SubscriptionDetailModal';
import type { RootStackParamList } from '@/navigation/Navigations';
import { COLORS } from '@/theme/colors.theme';
import type { CurrentSubscription, SubscriptionPlan } from './models/subscription.model';
import { getSubscriptionService } from './services/getSubscription.service';
import { getUserSubscriptionService } from './services/getUserSubscription.service';
import { initMomoPaymentService } from './services/initPayment.service';
import { subscribePlanService } from './services/subscribePlan.service';

const getErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error && 'message' in error) return String(error.message);
  return 'Có lỗi xảy ra. Vui lòng thử lại.';
};

const PlanSkeleton = () => (
  <View className="rounded-[35px] bg-[#DDE5D0] p-[5px]">
    <View className="rounded-[30px] bg-white p-5">
      <View className="h-12 w-12 rounded-[18px] bg-[#EDF1E7]" />
      <View className="mt-5 h-6 w-36 rounded-full bg-[#EDF1E7]" />
      <View className="mt-3 h-4 w-full rounded-full bg-[#EDF1E7]" />
      <View className="mt-2 h-4 w-3/4 rounded-full bg-[#EDF1E7]" />
      <View className="mt-7 h-10 w-40 rounded-full bg-[#EDF1E7]" />
    </View>
  </View>
);

const SubcriptionScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<CurrentSubscription>();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<{
    orderCode: string;
    planName: string;
  }>();
  const [error, setError] = useState<string>();

  const loadPlans = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    setError(undefined);
    try {
      const [plansResponse, currentSubscriptionResponse] = await Promise.allSettled([
        getSubscriptionService(),
        getUserSubscriptionService(),
      ]);

      if (plansResponse.status === 'rejected') {
        throw plansResponse.reason;
      }

      setPlans(Array.isArray(plansResponse.value?.data) ? plansResponse.value.data : []);
      setCurrentSubscription(
        currentSubscriptionResponse.status === 'fulfilled'
          ? currentSubscriptionResponse.value
          : undefined
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans]);

  const purchaseBlocked =
    currentSubscription?.status === 'ACTIVE' && currentSubscription.planType !== 'FREE';
  const purchaseBlockedMessage = purchaseBlocked
    ? `Bạn đang sử dụng gói ${currentSubscription.planName}. Vui lòng hủy gói hiện tại trước khi đăng ký gói khác, hoặc gia hạn gói đang dùng trong thẻ gói hiện tại.`
    : undefined;

  const purchasePlan = async () => {
    if (!selectedPlan) return;

    if (purchaseBlocked && currentSubscription) {
      Alert.alert(
        'Chưa thể đăng ký gói mới',
        `Bạn đang sử dụng gói ${currentSubscription.planName}. Vui lòng hủy gói hiện tại trước khi đăng ký gói khác.`
      );
      return;
    }

    try {
      setPurchasing(true);
      const planToPurchase = selectedPlan;

      if (planToPurchase.price > 0) {
        const payment = await initMomoPaymentService(planToPurchase.planId);
        setSelectedPlan(undefined);
        setPendingPayment({ orderCode: payment.orderCode, planName: planToPurchase.planName });
        await Linking.openURL(payment.payUrl);
        return;
      }

      await subscribePlanService(planToPurchase.planId);
      setSelectedPlan(undefined);

      Alert.alert('Đăng ký thành công', `Gói ${planToPurchase.planName} đã được kích hoạt.`);
    } catch (requestError) {
      Alert.alert('Chưa thể mua gói', getErrorMessage(requestError));
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#EEF1E4]" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#EEF1E4" />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadPlans(true)}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <View className="flex-row items-center justify-between pt-3">
          <Pressable
            onPress={() => navigation.goBack()}
            className="h-11 w-11 items-center justify-center rounded-full bg-white">
            <MaterialCommunityIcons name="arrow-left" size={20} color={COLORS.text} />
          </Pressable>
          <View className="rounded-full bg-[#DDE6CD] px-3 py-2">
            <Text className="font-beVietnamProBold text-[10px] uppercase tracking-[1.5px] text-primary">
              Genifit plans
            </Text>
          </View>
        </View>

        <View className="pb-8 pt-12">
          <Text className="font-plusJakartaBold text-[34px] leading-[41px] text-text">
            Chọn nhịp độ phù hợp{`\n`}với hành trình của bạn.
          </Text>
          <Text className="mt-4 max-w-[340px] font-beVietnamPro text-base leading-6 text-textSecondary">
            Mỗi gói mở ra một mức hỗ trợ khác nhau. Chạm vào card để xem chi tiết.
          </Text>
        </View>

        {currentSubscription ? (
          <View className="mb-5">
            <CurrentSubscriptionCard
              currentSubscription={currentSubscription}
              onBrowsePlans={() => undefined}
              onSubscriptionChange={() => loadPlans(true)}
            />
          </View>
        ) : null}

        {pendingPayment ? (
          <View className="mb-4 rounded-[28px] bg-white p-4">
            <View className="flex-row items-center">
              <View className="h-11 w-11 items-center justify-center rounded-[17px] bg-[#FBE9F3]">
                <MaterialCommunityIcons name="wallet-outline" size={22} color="#A64678" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-plusJakartaBold text-base text-text">
                  Đang chờ thanh toán MoMo
                </Text>
                <Text className="mt-1 font-beVietnamPro text-xs leading-5 text-textSecondary">
                  {pendingPayment.planName} - Mã đơn {pendingPayment.orderCode}
                </Text>
              </View>
              <Pressable
                onPress={() => setPendingPayment(undefined)}
                className="h-10 w-10 items-center justify-center rounded-full bg-[#F4F6EC]">
                <MaterialCommunityIcons name="close" size={18} color={COLORS.textSecondary} />
              </Pressable>
            </View>
          </View>
        ) : null}

        {error ? (
          <View className="mb-4 flex-row items-center rounded-[24px] bg-[#FCE9E3] p-4">
            <MaterialCommunityIcons name="cloud-alert-outline" size={22} color="#A64E43" />
            <Text className="ml-3 flex-1 font-beVietnamPro text-sm text-[#A64E43]">{error}</Text>
            <Pressable
              onPress={() => loadPlans()}
              className="h-10 w-10 items-center justify-center rounded-full bg-white">
              <MaterialCommunityIcons name="refresh" size={19} color="#A64E43" />
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View className="gap-4">
            <PlanSkeleton />
            <PlanSkeleton />
          </View>
        ) : plans.length ? (
          <View className="gap-4">
            {plans.map((plan, index) => (
              <SubscriptionCard
                key={plan.planId}
                plan={plan}
                index={index}
                onPress={setSelectedPlan}
              />
            ))}
          </View>
        ) : (
          <View className="items-center rounded-[32px] bg-white px-6 py-10">
            <MaterialCommunityIcons name="package-variant-closed" size={34} color="#9AA88A" />
            <Text className="mt-4 font-plusJakartaBold text-lg text-text">
              Chưa có gói đang mở bán
            </Text>
            <Text className="mt-2 text-center font-beVietnamPro text-sm text-textSecondary">
              Kéo xuống để cập nhật lại danh sách.
            </Text>
          </View>
        )}
      </ScrollView>

      <PlanDetailModal
        plan={selectedPlan}
        visible={Boolean(selectedPlan)}
        purchasing={purchasing}
        purchaseBlocked={purchaseBlocked}
        purchaseBlockedMessage={purchaseBlockedMessage}
        onClose={() => !purchasing && setSelectedPlan(undefined)}
        onPurchase={purchasePlan}
      />
    </SafeAreaView>
  );
};

export default SubcriptionScreen;
