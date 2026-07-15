import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  Pressable,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { navigationRef } from '@/navigation/navigationRef';
// import { useNavigationState } from '@react-navigation/native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BUTTON_SIZE = 60;
const EDGE_PADDING = 16;
const INACTIVE_OPACITY = 0.4; // Ð? m? khi d? không (40%)
const ACTIVE_OPACITY = 1.0; // Ð? d?m khi ch?m vào (100%)

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

const getInitialPosition = () => ({
  x: SCREEN_WIDTH - BUTTON_SIZE - EDGE_PADDING,
  y: SCREEN_HEIGHT / 2 - BUTTON_SIZE / 2,
});

const AIFloatingButton = () => {
  const pan = useRef(new Animated.ValueXY(getInitialPosition())).current;
  const startPosition = useRef(getInitialPosition());
  const buttonOpacity = useRef(new Animated.Value(INACTIVE_OPACITY)).current;
  const [currentRouteName, setCurrentRouteName] = useState<string | undefined>();

  useEffect(() => {
    const updateRouteName = () => {
      if (navigationRef.isReady()) {
        setCurrentRouteName(navigationRef.getCurrentRoute()?.name);
      }
    };

    const timeout = setTimeout(updateRouteName, 100);
    const unsubscribe = navigationRef.addListener('state', updateRouteName);

    return () => {
      clearTimeout(timeout);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  useEffect(() => {
    const { x, y } = getInitialPosition();
    pan.setValue({ x, y });
  }, [pan]);

  const isHomeRoute = currentRouteName === 'home';

  const snapToEdge = (nextX: number, nextY: number) => {
    const safeY = clamp(nextY, 100, SCREEN_HEIGHT - 150);
    const isLeftHalf = nextX + BUTTON_SIZE / 2 < SCREEN_WIDTH / 2;

    Animated.spring(pan, {
      toValue: {
        x: isLeftHalf ? EDGE_PADDING : SCREEN_WIDTH - BUTTON_SIZE - EDGE_PADDING,
        y: safeY,
      },
      friction: 6,
      tension: 40,
      useNativeDriver: false,
    }).start();
  };

  const animateOpacity = (toValue: number) => {
    Animated.timing(buttonOpacity, {
      toValue,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dx) > 3 || Math.abs(gestureState.dy) > 3,
      onPanResponderGrant: () => {
        animateOpacity(ACTIVE_OPACITY);
        startPosition.current = {
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        };
      },
      onPanResponderMove: (_, gestureState) => {
        pan.setValue({
          x: startPosition.current.x + gestureState.dx,
          y: startPosition.current.y + gestureState.dy,
        });
      },
      onPanResponderRelease: (_, gestureState) => {
        animateOpacity(INACTIVE_OPACITY);
        const movedDistance = Math.hypot(gestureState.dx, gestureState.dy);
        const currentX = startPosition.current.x + gestureState.dx;
        const currentY = startPosition.current.y + gestureState.dy;

        if (movedDistance < 4) {
          if (navigationRef.isReady()) {
            navigationRef.navigate('AIChatScreen');
          }
          return;
        }

        snapToEdge(currentX, currentY);
      },
      onPanResponderTerminate: (_, gestureState) => {
        animateOpacity(INACTIVE_OPACITY);
        const currentX = startPosition.current.x + gestureState.dx;
        const currentY = startPosition.current.y + gestureState.dy;
        snapToEdge(currentX, currentY);
      },
    })
  ).current;

  if (!isHomeRoute ) {
    return null;
  }

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        pan.getLayout(),
        {
          position: 'absolute',
          zIndex: 9999,
          elevation: 9999,
          opacity: buttonOpacity,
        },
      ]}>
      <Pressable
        onPress={() => {
          if (navigationRef.isReady()) {
            navigationRef.navigate('AIChatScreen');
          }
        }}
        onPressIn={() => animateOpacity(ACTIVE_OPACITY)}
        onPressOut={() => setTimeout(() => animateOpacity(INACTIVE_OPACITY), 300)}
        className="h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-primary shadow-lg shadow-primary/40"
        style={{ elevation: 8 }}>
        <MaterialCommunityIcons name="robot-happy" size={32} color="#FFF" />
        {/* <View className="absolute right-0 top-0 h-4 w-4 rounded-full border-2 border-white bg-red-500" /> */}
      </Pressable>
    </Animated.View>
  );
};

export default AIFloatingButton;

