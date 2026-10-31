import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useHydrated } from './useHydrated';

export type KuwiAvatarMood = 'happy' | 'worry' | 'sleep' | 'celebrate';

/** Either one of Kuwi's faces or a photo the person picked (stored as a small data URI). */
export type Avatar = { kind: 'kuwi'; mood: KuwiAvatarMood } | { kind: 'photo'; uri: string };

interface ProfileState {
  name: string;
  avatar: Avatar;
  hapticsOn: boolean;
  setProfile: (name: string, avatar: Avatar) => void;
  setHapticsOn: (on: boolean) => void;
  reset: () => void;
}

const INITIAL = { name: '', avatar: { kind: 'kuwi', mood: 'happy' } as Avatar, hapticsOn: true };

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      ...INITIAL,
      setProfile: (name, avatar) => set({ name: name.trim().slice(0, 20), avatar }),
      setHapticsOn: (hapticsOn) => set({ hapticsOn }),
      reset: () => set({ ...INITIAL }),
    }),
    { name: 'pisopouch-profile', version: 1, storage: createJSONStorage(() => AsyncStorage) },
  ),
);

export const useProfileHydrated = (): boolean => useHydrated(useProfileStore);
