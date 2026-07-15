import { useEffect, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export const TIME_WHEEL_ITEM_HEIGHT = 48;

type TimeWheelProps = {
  data: string[];
  value: string;
  onChange: (value: string) => void;
};

const TimeWheel = ({ data, value, onChange }: TimeWheelProps) => {
  const scrollRef = useRef<ScrollView>(null);
  const selectedIndex = Math.max(data.indexOf(value), 0);
  const [visibleIndex, setVisibleIndex] = useState(selectedIndex);
  const visibleIndexRef = useRef(selectedIndex);
  const snapOffsets = data.map((_, index) => index * TIME_WHEEL_ITEM_HEIGHT);
  const wheelData: (string | null)[] = [null, null, ...data, null, null];

  const scrollToIndex = (index: number, animated: boolean) => {
    scrollRef.current?.scrollTo({
      y: index * TIME_WHEEL_ITEM_HEIGHT,
      animated,
    });
  };

  useEffect(() => {
    visibleIndexRef.current = selectedIndex;
    setVisibleIndex(selectedIndex);

    const frame = requestAnimationFrame(() => scrollToIndex(selectedIndex, false));
    return () => cancelAnimationFrame(frame);
  }, [selectedIndex]);

  const getIndexFromOffset = (offset: number) =>
    Math.max(0, Math.min(Math.round(offset / TIME_WHEEL_ITEM_HEIGHT), data.length - 1));

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = getIndexFromOffset(event.nativeEvent.contentOffset.y);
    if (nextIndex === visibleIndexRef.current) return;

    visibleIndexRef.current = nextIndex;
    setVisibleIndex(nextIndex);
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentOffset = event.nativeEvent.contentOffset.y;
    const nextIndex = getIndexFromOffset(currentOffset);
    const targetOffset = nextIndex * TIME_WHEEL_ITEM_HEIGHT;

    visibleIndexRef.current = nextIndex;
    setVisibleIndex(nextIndex);
    onChange(data[nextIndex]);

    if (Math.abs(currentOffset - targetOffset) > 0.5) {
      scrollToIndex(nextIndex, true);
    }
  };

  return (
    <View style={styles.wheel}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
        decelerationRate="fast"
        disableIntervalMomentum
        snapToOffsets={snapOffsets}
        snapToAlignment="start"
        scrollEventThrottle={16}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        onScroll={handleScroll}
        onScrollEndDrag={(event) => {
          const velocity = Math.abs(event.nativeEvent.velocity?.y ?? 0);
          if (velocity < 0.05) handleScrollEnd(event);
        }}
        onMomentumScrollEnd={handleScrollEnd}>
        {wheelData.map((item, index) => {
          const isSelected = item !== null && index === visibleIndex + 2;

          return (
            <View key={item === null ? `spacer-${index}` : item} style={styles.item}>
              {item !== null ? (
                <Text
                  className={
                    isSelected
                      ? 'font-plusJakartaSans text-[28px] text-text'
                      : 'font-beVietnamProMedium text-[21px] text-[#A3A899]'
                  }>
                  {item}
                </Text>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wheel: {
    width: 88,
    height: TIME_WHEEL_ITEM_HEIGHT * 5,
    overflow: 'hidden',
    zIndex: 1,
  },
  item: {
    height: TIME_WHEEL_ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TimeWheel;
