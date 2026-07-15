import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { JwtPayload } from "@/model/auth/jwtPayload";
import { LogoutService } from "@/services/auth/logout.service";

type AuthState = {
  user: JwtPayload | null;
  token: string | null;
  refreshToken: string | null;
  isInitialized: boolean;
  needsOnboarding: boolean;
  login: (user: JwtPayload, token: string, refreshToken: string | null, needsOnboarding?: boolean) => void;
  setAuth: (user: JwtPayload, token: string, refreshToken: string | null) => void;
  hydrate: () => void;
  clearAuth: () => void;
  setNeedsOnboarding: (value: boolean) => void;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isInitialized: false,
      needsOnboarding: false,

      login: (user, token, refreshToken, needsOnboarding = false) => {
        set({
          user,
          token,
          refreshToken,
          needsOnboarding,
          isInitialized: true,
        });
      },

      setAuth: (user, token, refreshToken) => {
        set({
          user,
          token,
          refreshToken,
          isInitialized: true,
        });
      },

      hydrate: () => {
       
        set((state) => ({ ...state, isInitialized: true }));
      },

      clearAuth: () => {
        set({ user: null, token: null, refreshToken: null, isInitialized: true, needsOnboarding: false });
      },

      setNeedsOnboarding: (value) => set({ needsOnboarding: value }),

      logout: async () => {
        const { token, refreshToken } = useAuthStore.getState();

        try {
          if (token || refreshToken) {
            await LogoutService({
              accessToken: token || '',
              refreshToken: refreshToken || '',
            });
          }
        } catch (error) {
          console.warn('Logout API failed, clearing local auth instead:', error);
        } finally {
          set({ user: null, token: null, refreshToken: null, isInitialized: true, needsOnboarding: false });
        }
      },
    }),
    {
      name: 'account_cms',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user, token: state.token, refreshToken: state.refreshToken, needsOnboarding: state.needsOnboarding }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isInitialized = true;
        }
      },
    }
  )
);
