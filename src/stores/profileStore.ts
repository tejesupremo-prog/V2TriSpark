// src/stores/profileStore.ts
import { create } from 'zustand';
import { UserProfile, SpecialCircumstances } from '@shared/types';

interface ProfileState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;

  setProfile: (profile: UserProfile | null) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateDefaultCircumstances: (
    circumstances: Partial<SpecialCircumstances>,
  ) => void;
  setLeanBackMode: (enabled: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

const defaultSpecialCircumstances: SpecialCircumstances = {
  autism: false,
  adhd: false,
  sensory: false,
  wheelchair: false,
  stroller: false,
  allergies: { enabled: false, details: '' },
};

export const useProfileStore = create<ProfileState>((set) => ({
  profile: null,
  isLoading: false,
  error: null,

  setProfile: (profile) => set({ profile, isLoading: false }),

  updateProfile: (updates) =>
    set((state) => ({
      profile: state.profile ? { ...state.profile, ...updates } : null,
    })),

  updateDefaultCircumstances: (circumstances) =>
    set((state) => ({
      profile: state.profile
        ? {
            ...state.profile,
            defaultSpecialCircumstances: {
              ...(state.profile.defaultSpecialCircumstances ??
                defaultSpecialCircumstances),
              ...circumstances,
            },
          }
        : null,
    })),

  setLeanBackMode: (enabled) =>
    set((state) => ({
      profile: state.profile
        ? { ...state.profile, leanBackModeEnabled: enabled }
        : null,
    })),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),
}));
