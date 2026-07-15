import { createNavigationContainerRef } from '@react-navigation/native';
import type { RootStackParamList } from './Navigations';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();
