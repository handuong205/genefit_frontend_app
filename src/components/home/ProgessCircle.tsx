import { HomeStatus, StatusColor } from '@/screen/home/models/getDailyTracking.model';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useRef } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

type CaloriesRingProps = {
  data?: HomeStatus;
};

const STATUS_COLORS: Record<StatusColor, string> = {
  BLUE: '#8FBCE8',
  GREEN: '#DCEAC3',
  YELLOW: '#F2D984',
  ORANGE: '#E7A264',
  RED: '#E48B82',
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const ProgressCircle = ({ data }: CaloriesRingProps) => {
  const totalCalories = data?.totalCalories ?? 0;
  const targetCalories = data?.targetCalories ?? 0;
  const statusColor = data?.statusColor ?? 'GREEN';
  const remainingCalories = Math.max(targetCalories - totalCalories, 0);
  const radius = 78;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;
  const progress = targetCalories > 0 ? Math.min(totalCalories / targetCalories, 1) : 0;

  const activeColor = STATUS_COLORS[statusColor] || STATUS_COLORS.GREEN;

  const animatedProgress = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      animatedProgress.setValue(0);

      const animation = Animated.timing(animatedProgress, {
        toValue: progress,
        duration: 1200,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: false,
      });

      animation.start();

      return () => {
        animation.stop();
      };
    }, [progress, animatedProgress])
  );

  const strokeDashoffset = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View className="items-center justify-center py-6">
      <View className="relative h-[214px] w-[214px] items-center justify-center rounded-full bg-white/10">
        <Svg
          width={190}
          height={190}
          style={{
            position: 'absolute',
          }}>
          <Circle
            cx="95"
            cy="95"
            r={radius}
            stroke="rgba(255,255,255,0.13)"
            strokeWidth={strokeWidth}
            fill="none"
          />

          <AnimatedCircle
            cx="95"
            cy="95"
            r={radius}
            stroke={activeColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            rotation="-90"
            origin="95,95"
          />
        </Svg>

        <View className="items-center justify-center px-4">
          <Text className={`font-plusJakartaBold text-4xl `} style={{ color: activeColor }}>
            {remainingCalories.toLocaleString()}
          </Text>

          <Text className="text-textSecondary mt-2 text-center font-beVietnamProMedium text-xs">
            kcal còn lại
          </Text>

          <Text className="mt-2 text-center font-plusJakartaSans text-xs">
            <Text className="" style={{ color: activeColor }}>{totalCalories.toLocaleString()}</Text>
            <Text className="text-primary"> / </Text>
            <Text className="text-primary">{targetCalories.toLocaleString()}</Text>
            <Text className="text-primary"> kcal</Text>
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ProgressCircle;
