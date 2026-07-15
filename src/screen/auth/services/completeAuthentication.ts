import type { LoginResponse } from '@/model/auth/loginResponse.model';
import { useAuthStore } from '@/store/useAuthStore';
import { decodeToken } from '@/utils/jwt';
import { getProfileService } from '@/screen/profile/services/getProfile.service';

export const completeAuthentication = async (auth: LoginResponse, forceOnboarding?: boolean) => {
  if (!auth.accessToken) throw new Error('Phản hồi đăng nhập không hợp lệ.');

  if (forceOnboarding !== undefined) {
    useAuthStore.getState().login(
      decodeToken(auth.accessToken), auth.accessToken, auth.refreshToken ?? null, forceOnboarding
    );
    return;
  }

  const account = await getProfileService(auth.accessToken);
  useAuthStore.getState().login(
    decodeToken(auth.accessToken), auth.accessToken, auth.refreshToken ?? null, !account.userProfile
  );
};
