// src/stores/plannerStore.ts
import { create } from 'zustand';
import { DayPlan, ScheduleItem, RePlanScenario } from '@shared/types';

interface PlannerState {
  days: DayPlan[];
  activeDayNumber: number;
  isDragging: boolean;
  isGenerating: boolean;
  rePlanScenario: RePlanScenario | null;
  error: string | null;

  setDays: (days: DayPlan[]) => void;
  setActiveDay: (dayNumber: number) => void;
  addItemToDay: (dayNumber: number, item: ScheduleItem) => void;
  updateItem: (
    dayNumber: number,
    itemId: string,
    updates: Partial<ScheduleItem>,
  ) => void;
  removeItem: (dayNumber: number, itemId: string) => void;
  reorderItems: (dayNumber: number, reorderedItems: ScheduleItem[]) => void;
  swapItem: (
    dayNumber: number,
    itemId: string,
    replacement: ScheduleItem,
  ) => void;
  markDayComplete: (dayNumber: number, isComplete: boolean) => void;
  setDragging: (isDragging: boolean) => void;
  setGenerating: (isGenerating: boolean) => void;
  setRePlanScenario: (scenario: RePlanScenario | null) => void;
  setError: (error: string | null) => void;
  getDayBudget: (dayNumber: number) => number;
}

export const usePlannerStore = create<PlannerState>((set, get) => ({
  days: [],
  activeDayNumber: 1,
  isDragging: false,
  isGenerating: false,
  rePlanScenario: null,
  error: null,

  setDays: (days) => set({ days }),

  setActiveDay: (activeDayNumber) => set({ activeDayNumber }),

  addItemToDay: (dayNumber, item) =>
    set((state) => ({
      days: state.days.map((day) =>
        day.dayNumber === dayNumber
          ? { ...day, items: [...day.items, item] }
          : day,
      ),
    })),

  updateItem: (dayNumber, itemId, updates) =>
    set((state) => ({
      days: state.days.map((day) =>
        day.dayNumber === dayNumber
          ? {
              ...day,
              items: day.items.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item,
              ),
            }
          : day,
      ),
    })),

  removeItem: (dayNumber, itemId) =>
    set((state) => ({
      days: state.days.map((day) =>
        day.dayNumber === dayNumber
          ? { ...day, items: day.items.filter((item) => item.id !== itemId) }
          : day,
      ),
    })),

  reorderItems: (dayNumber, reorderedItems) =>
    set((state) => ({
      days: state.days.map((day) =>
        day.dayNumber === dayNumber ? { ...day, items: reorderedItems } : day,
      ),
    })),

  swapItem: (dayNumber, itemId, replacement) =>
    set((state) => ({
      days: state.days.map((day) =>
        day.dayNumber === dayNumber
          ? {
              ...day,
              items: day.items.map((item) =>
                item.id === itemId ? replacement : item,
              ),
            }
          : day,
      ),
    })),

  markDayComplete: (dayNumber, isComplete) =>
    set((state) => ({
      days: state.days.map((day) =>
        day.dayNumber === dayNumber ? { ...day, isComplete } : day,
      ),
    })),

  setDragging: (isDragging) => set({ isDragging }),

  setGenerating: (isGenerating) => set({ isGenerating }),

  setRePlanScenario: (rePlanScenario) => set({ rePlanScenario }),

  setError: (error) => set({ error }),

  getDayBudget: (dayNumber) => {
    const day = get().days.find((d) => d.dayNumber === dayNumber);
    if (!day) return 0;
    return day.items.reduce((sum, item) => sum + item.cost, 0);
  },
}));
