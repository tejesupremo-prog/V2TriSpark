// src/stores/tripStore.ts
import { create } from 'zustand';
import { Trip, TripStart, SpecialCircumstances } from '@shared/types';

interface TripState {
  trips: Trip[];
  currentTrip: Trip | null;
  isLoading: boolean;
  error: string | null;

  setTrips: (trips: Trip[]) => void;
  setCurrentTrip: (trip: Trip | null) => void;
  addTrip: (trip: Trip) => void;
  updateTrip: (tripId: string, updates: Partial<Trip>) => void;
  removeTrip: (tripId: string) => void;
  setTripStart: (tripId: string, tripStart: TripStart) => void;
  setSpecialCircumstances: (
    tripId: string,
    circumstances: SpecialCircumstances,
  ) => void;
  recalculateTotalBudget: (tripId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useTripStore = create<TripState>((set, get) => ({
  trips: [],
  currentTrip: null,
  isLoading: false,
  error: null,

  setTrips: (trips) => set({ trips }),

  setCurrentTrip: (currentTrip) => set({ currentTrip }),

  addTrip: (trip) =>
    set((state) => ({ trips: [...state.trips, trip] })),

  updateTrip: (tripId, updates) =>
    set((state) => ({
      trips: state.trips.map((t) =>
        t.id === tripId ? { ...t, ...updates } : t,
      ),
      currentTrip:
        state.currentTrip?.id === tripId
          ? { ...state.currentTrip, ...updates }
          : state.currentTrip,
    })),

  removeTrip: (tripId) =>
    set((state) => ({
      trips: state.trips.filter((t) => t.id !== tripId),
      currentTrip:
        state.currentTrip?.id === tripId ? null : state.currentTrip,
    })),

  setTripStart: (tripId, tripStart) => {
    const { updateTrip } = get();
    updateTrip(tripId, { tripStart });
  },

  setSpecialCircumstances: (tripId, specialCircumstances) => {
    const { updateTrip } = get();
    updateTrip(tripId, { specialCircumstances });
  },

  recalculateTotalBudget: (tripId) => {
    const { trips, updateTrip } = get();
    const trip = trips.find((t) => t.id === tripId);
    if (!trip) return;
    const totalBudget = trip.days.reduce((sum, day) => sum + day.dayBudget, 0);
    updateTrip(tripId, { totalBudget });
  },

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),
}));
