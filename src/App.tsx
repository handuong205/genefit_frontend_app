import '../global.css';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import Navigations from './navigation/Navigations';
import { FONTS } from './theme/fonts.theme';
import { PlusJakartaSans_700Bold, } from '@expo-google-fonts/plus-jakarta-sans';
import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
} from '@expo-google-fonts/be-vietnam-pro';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import AIFloatingButton from './components/AI/AIFloatingButton';
import { navigationRef } from './navigation/navigationRef';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});


export default function App() {
  const [fontLoad, error] = useFonts({
    [FONTS.PlusJakartaSans]: PlusJakartaSans_700Bold,
    [FONTS.BeVietNamPro]: BeVietnamPro_400Regular,
    [FONTS.BeVietNamPro_Medium]: BeVietnamPro_500Medium,
    [FONTS.BeVietNamPro_Bold]: BeVietnamPro_600SemiBold,
  });

  useEffect(() => {
    if(fontLoad || error) {
       SplashScreen.hideAsync();
    }
  }, [fontLoad, error]);

  if(!fontLoad && !error) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        {/* <TabProvider> */}
          <SafeAreaProvider>
            <NavigationContainer ref={navigationRef}>
                <Navigations />
                <AIFloatingButton />
            </NavigationContainer>
            
          </SafeAreaProvider>
        {/* </TabProvider> */}
      </BottomSheetModalProvider>
      
    </GestureHandlerRootView>
  );
}
