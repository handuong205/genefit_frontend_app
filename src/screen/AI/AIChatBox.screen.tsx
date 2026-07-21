import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Keyboard,
  LayoutChangeEvent,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/colors.theme';
import { useAuthStore } from '@/store/useAuthStore';
import { ChatResponse } from './model/ChatBody.model';
import { ChatHistoryResponse, ChatMessage } from './model/ChatResponse.model';
import { getHistoryChatService } from './services/getHistoryChat.service';
import { postChatService } from './services/postChat.service';
import Markdown from 'react-native-markdown-display';
import { getMarkdownStyles } from '@/utils/markdownStyle';
import { getProfileService } from '../profile/services/getProfile.service';

type ChatBubble = {
  id: string;
  role: 'user' | 'ai';
  text: string;
  createdAt: string;
  pending?: boolean;
};

type ApiData<T> = T | { data: T };

const PAGE_SIZE = 10;
const DEFAULT_DAILY_CALORIE_GOAL = 2000;
const COMPOSER_HORIZONTAL_PADDING = 16;
const SUGGESTIONS_HEIGHT = 66;

const unwrapApiData = <T,>(response: ApiData<T>): T => {
  return response && typeof response === 'object' && 'data' in response ? response.data : response;
};

const toBubbles = (historyMessages: ChatMessage[]): ChatBubble[] => {
  return [...historyMessages]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .flatMap((message) => [
      {
        id: `${message.id}-prompt`,
        role: 'user' as const,
        text: message.prompt,
        createdAt: message.createdAt,
      },
      {
        id: `${message.id}-response`,
        role: 'ai' as const,
        text: message.response,
        createdAt: message.createdAt,
      },
    ]);
};

const AIChatBoxScreen = () => {
  const flatListRef = useRef<FlatList<ChatBubble>>(null);
  const shouldScrollToEndRef = useRef(true);
  const keyboardOffset = useRef(new Animated.Value(0)).current;
  const user = useAuthStore((state) => state.user);
  const userId = user?.id?.toString();
  const userName = user?.sub ?? 'Genefit user';
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState<ChatBubble[]>([]);
  const [input, setInput] = useState('');
  const [cursor, setCursor] = useState<number | null>(null);
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(DEFAULT_DAILY_CALORIE_GOAL);
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [composerHeight, setComposerHeight] = useState(72);

  const suggestedPrompts = useMemo(
    () => [
      'Hôm nay tôi nên ăn gì?',
      'Gợi ý bữa tối ít calo',
      'Tôi nên ăn bao nhiêu protein mỗi ngày?',
    ],
    []
  );

  const fetchHistory = useCallback(
    async (nextCursor?: number | null, isLoadMore = false) => {
      if (!userId) return;

      shouldScrollToEndRef.current = !isLoadMore;
      setErrorMessage(null);
      if (isLoadMore) {
        setIsLoadingMore(true);
      } else {
        setIsLoadingHistory(true);
      }

      try {
        const response = await getHistoryChatService(userId, {
          cursor: nextCursor,
          pageSize: PAGE_SIZE,
        });
        const payload = unwrapApiData<ChatHistoryResponse>(response);
        const nextMessages = toBubbles(payload.messages ?? []);

        setMessages((current) => (isLoadMore ? [...nextMessages, ...current] : nextMessages));
        setCursor(payload.nextCursor ?? null);
        setHasMore(Boolean(payload.hasMore));
      } catch (error) {
        console.error('Error loading chat history:', error);
        setErrorMessage('Không thể tải lịch sử chat.');
      } finally {
        if (isLoadMore) {
          setIsLoadingMore(false);
        } else {
          setIsLoadingHistory(false);
        }
      }
    },
    [userId]
  );

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadChatContext = async () => {
        try {
          const profileResponse = await getProfileService();
          const targetCalories = Math.round(
            profileResponse.userProfile?.baseTargetCalorie ?? DEFAULT_DAILY_CALORIE_GOAL
          );
          if (isActive && targetCalories > 0) {
            setDailyCalorieGoal(targetCalories);
          }
        } catch (error) {
          console.warn('Could not load target calorie for AI chat:', error);
          if (isActive) {
            setDailyCalorieGoal(DEFAULT_DAILY_CALORIE_GOAL);
          }
        }

        if (isActive) {
          await fetchHistory(null);
        }
      };

      void loadChatContext();

      return () => {
        isActive = false;
      };
    }, [fetchHistory])
  );

  useEffect(() => {
    const animateKeyboard = (height: number, duration = 220) => {
      Animated.timing(keyboardOffset, {
        toValue: Math.max(height - insets.bottom, 0),
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    };

    const showSubscription = Keyboard.addListener('keyboardWillShow', (event) => {
      animateKeyboard(event.endCoordinates.height, event.duration || 250);
    });
    const changeSubscription = Keyboard.addListener('keyboardWillChangeFrame', (event) => {
      animateKeyboard(event.endCoordinates.height, event.duration || 250);
    });
    const didShowSubscription = Keyboard.addListener('keyboardDidShow', (event) => {
      animateKeyboard(event.endCoordinates.height, 180);
    });
    const hideSubscription = Keyboard.addListener('keyboardWillHide', (event) => {
      animateKeyboard(0, event.duration || 220);
    });
    const didHideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      animateKeyboard(0, 160);
    });

    return () => {
      showSubscription.remove();
      changeSubscription.remove();
      didShowSubscription.remove();
      hideSubscription.remove();
      didHideSubscription.remove();
    };
  }, [insets.bottom, keyboardOffset]);

  const loadMoreHistory = () => {
    if (!hasMore || isLoadingMore) return;
    fetchHistory(cursor, true);
  };

  const handleComposerLayout = (event: LayoutChangeEvent) => {
    setComposerHeight(event.nativeEvent.layout.height);
  };

  const sendMessage = async (value = input) => {
    const messageText = value.trim();
    if (!messageText || !userId || isSending) return;

    const now = new Date().toISOString();
    const userBubble: ChatBubble = {
      id: `local-user-${now}`,
      role: 'user',
      text: messageText,
      createdAt: now,
    };
    const pendingBubble: ChatBubble = {
      id: `local-ai-${now}`,
      role: 'ai',
      text: 'AI đang suy nghĩ...',
      createdAt: now,
      pending: true,
    };

    shouldScrollToEndRef.current = true;
    setInput('');
    setIsSending(true);
    setErrorMessage(null);
    setMessages((current) => [...current, userBubble, pendingBubble]);

    try {
      const response = await postChatService(userId, {
        message: messageText,
        userName,
        dailyCalorieGoal,
      });
      const payload = unwrapApiData<ChatResponse>(response);

      setMessages((current) =>
        current.map((item) =>
          item.id === pendingBubble.id
            ? {
                ...item,
                text: payload.message || 'AI chưa có câu trả lời.',
                pending: false,
              }
            : item
        )
      );
    } catch (error) {
      console.error('Error sending chat message:', error);
      setMessages((current) => current.filter((item) => item.id !== pendingBubble.id));
      setErrorMessage('Không gửi được tin nhắn. Vui lòng thử lại.');
      setInput(messageText);
    } finally {
      setIsSending(false);
    }
  };

  const renderMessage = ({ item }: { item: ChatBubble }) => {
    const isUser = item.role === 'user';

    return (
      <View className={`mb-3 flex-row ${isUser ? 'justify-end' : 'justify-start'}`}>
        {!isUser && (
          <View className="mr-2 h-9 w-9 items-center justify-center rounded-full bg-primary">
            <MaterialCommunityIcons name="robot-happy" size={20} color={COLORS.white} />
          </View>
        )}

        <View
          className={`max-w-[78%] rounded-2xl px-4 py-3 ${
            isUser ? 'rounded-br-sm bg-primary' : 'rounded-bl-sm bg-white'
          }`}
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isUser ? 0.08 : 0.05,
            shadowRadius: 6,
            elevation: 1,
          }}>
          <Markdown style={getMarkdownStyles(isUser)}>{item.text}</Markdown>
          {item.pending && (
            <ActivityIndicator className="mt-2 self-start" size="small" color={COLORS.primary} />
          )}
        </View>
      </View>
    );
  };

  const renderEmptyState = () => {
    if (isLoadingHistory) {
      return (
        <View className="flex-1 items-center justify-center gap-3 px-8">
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text className="font-beVietnamPro text-textSecondary">Đang tải lịch sử chat...</Text>
        </View>
      );
    }

    return (
      <View className="flex-1 items-center justify-center px-8">
        <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-primary">
          <MaterialCommunityIcons name="robot-happy" size={34} color={COLORS.white} />
        </View>
        <Text className="text-center font-plusJakartaSans text-2xl text-text">GeneFit AI</Text>
        <Text className="mt-2 text-center font-beVietnamPro text-textSecondary">
          Chào mừng đến với GeneFit AI! Hãy bắt đầu trò chuyện bằng cách nhập tin nhắn bên dưới.
        </Text>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-surface">
      <View
        className="flex-row items-center justify-between border-b border-background/100 bg-background px-4 pb-3"
        style={{ paddingTop: Math.max(insets.top, 40) }}>
        <TouchableOpacity
          className="h-10 w-10 items-center justify-center rounded-full active:bg-gray-100"
          onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={COLORS.primary} />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center justify-center gap-2">
          <View className="h-8 w-8 items-center justify-center rounded-full bg-primary">
            <MaterialCommunityIcons name="robot-happy" size={20} color={COLORS.white} />
          </View>
          <Text className="font-plusJakartaSans text-lg font-bold text-text">GeneFit AI</Text>
        </View>

        <View className="h-10 w-10 items-center justify-center" />
      </View>

      <SafeAreaView className="flex-1 px-4" edges={['left', 'right']}>
        {errorMessage && (
          <View className="mb-3 mt-3 flex-row items-center rounded-2xl bg-red-50 px-4 py-3">
            <MaterialCommunityIcons name="alert-circle-outline" size={20} color="#EF4444" />
            <Text className="ml-2 flex-1 font-beVietnamPro text-sm text-red-500">
              {errorMessage}
            </Text>
          </View>
        )}

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          ListEmptyComponent={renderEmptyState}
          ListHeaderComponent={
            hasMore && messages.length > 0 ? (
              <TouchableOpacity
                onPress={loadMoreHistory}
                disabled={isLoadingMore}
                className="mb-4 mt-3 self-center rounded-full bg-white px-4 py-2">
                {isLoadingMore ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <Text className="font-beVietnamPro text-sm text-primary">Tải tin cũ hơn</Text>
                )}
              </TouchableOpacity>
            ) : null
          }
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 14,
            paddingBottom:
              composerHeight +
              Math.max(insets.bottom, 12) +
              (messages.length === 0 ? SUGGESTIONS_HEIGHT : 16),
          }}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (shouldScrollToEndRef.current) {
              flatListRef.current?.scrollToEnd({ animated: true });
            }
          }}
        />
      </SafeAreaView>

      <Animated.View
        className="absolute left-0 right-0 bg-surface"
        onLayout={handleComposerLayout}
        style={{
          bottom: Animated.add(keyboardOffset, 10),
          paddingBottom: Math.max(insets.bottom, 12),
          paddingHorizontal: COMPOSER_HORIZONTAL_PADDING,
          paddingTop: 8,
        }}>
        {messages.length === 0 && (
          <View className="mb-3 flex-row gap-2">
            {suggestedPrompts.map((prompt) => (
              <TouchableOpacity
                key={prompt}
                onPress={() => sendMessage(prompt)}
                disabled={isSending}
                className="flex-1 rounded-2xl bg-white px-3 py-3">
                <Text className="text-center font-beVietnamPro text-xs text-text">{prompt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View className="flex-row items-end rounded-3xl bg-white px-3 py-2">
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Nhập tin nhắn..."
            placeholderTextColor={COLORS.textSecondary}
            multiline
            editable={!isSending}
            className="max-h-28 flex-1 px-2 py-2 font-beVietnamPro text-base text-text"
          />
          <TouchableOpacity
            onPress={() => sendMessage()}
            disabled={!input.trim() || isSending}
            className={`h-11 w-11 items-center justify-center rounded-full ${
              input.trim() && !isSending ? 'bg-primary' : 'bg-gray-200'
            }`}>
            {isSending ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <MaterialCommunityIcons
                name="send"
                size={20}
                color={input.trim() ? COLORS.white : COLORS.textSecondary}
              />
            )}
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
};

export default AIChatBoxScreen;
