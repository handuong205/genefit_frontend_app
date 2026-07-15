import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { v4 as uuidv4 } from 'uuid';

import { axiosClient } from '@/api/axios';
import type { LoginResponse } from '@/model/auth/loginResponse.model';

const DEVICE_ID_KEY = 'genifit_device_id';

const secureStoreOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export const getOrCreateDeviceId = async (): Promise<string> => {
  let deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY, secureStoreOptions);

  if (!deviceId) {
    deviceId = await AsyncStorage.getItem(DEVICE_ID_KEY);

    if (!deviceId) {
      deviceId = uuidv4();
    }

    await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId, secureStoreOptions);

    await AsyncStorage.removeItem(DEVICE_ID_KEY);
  }

  return deviceId;
};

export const guestLoginService = async (deviceId: string): Promise<LoginResponse> => {
  const response = await axiosClient.post('/api/auth/guest-login', { deviceId });
  return response.data.data;
};
