// src/__tests__/stores.test.ts
// Unit tests for the 5 Zustand stores
// Note: Zustand stores are pure JS state — no React `act` needed.

// Helper to reset module registry between tests so each describe block
// gets a fresh store instance.
const resetAllStores = () => {
  jest.resetModules();
};

// ─── Auth Store ───────────────────────────────────────────────────────────────
describe('useAuthStore', () => {
  beforeEach(() => resetAllStores());

  it('starts with no user and isLoading=true', async () => {
    const { useAuthStore } = await import('../stores/authStore');
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isLoading).toBe(true);
    expect(state.isAuthenticated).toBe(false);
  });

  it('sets user and marks isAuthenticated', async () => {
    const { useAuthStore } = await import('../stores/authStore');
    const mockUser = {
      uid: 'u1',
      email: 'test@example.com',
      defaultSpecialCircumstances: {
        autism: false,
        adhd: false,
        sensory: false,
        wheelchair: false,
        stroller: false,
        allergies: { enabled: false, details: '' },
      },
      subscriptionTier: 'free' as const,
      leanBackModeEnabled: false,
      createdAt: new Date().toISOString(),
    };
    useAuthStore.getState().setUser(mockUser);
    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isLoading).toBe(false);
  });

  it('clears user on signOut', async () => {
    const { useAuthStore } = await import('../stores/authStore');
    useAuthStore.getState().signOut();
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });
});

// ─── Trip Store ───────────────────────────────────────────────────────────────
describe('useTripStore', () => {
  beforeEach(() => resetAllStores());

  const makeMockTrip = (id: string) => ({
    id,
    userId: 'u1',
    title: 'Test Trip',
    mode: 'ai-generated' as const,
    tripStart: {
      startDate: '2026-06-01',
      startTime: '09:00',
      startLocation: 'New York, NY',
      startLat: 40.7128,
      startLng: -74.006,
      totalDays: 3,
    },
    specialCircumstances: {
      autism: false,
      adhd: false,
      sensory: false,
      wheelchair: false,
      stroller: false,
      allergies: { enabled: false, details: '' },
    },
    days: [
      { dayNumber: 1, date: '2026-06-01', items: [], dayBudget: 100, isComplete: false },
      { dayNumber: 2, date: '2026-06-02', items: [], dayBudget: 150, isComplete: false },
    ],
    totalBudget: 250,
    currency: 'USD',
    status: 'planning' as const,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  it('adds a trip', async () => {
    const { useTripStore } = await import('../stores/tripStore');
    const trip = makeMockTrip('trip1');
    useTripStore.getState().addTrip(trip);
    expect(useTripStore.getState().trips).toHaveLength(1);
    expect(useTripStore.getState().trips[0].id).toBe('trip1');
  });

  it('removes a trip', async () => {
    const { useTripStore } = await import('../stores/tripStore');
    const trip = makeMockTrip('trip1');
    useTripStore.getState().addTrip(trip);
    useTripStore.getState().removeTrip('trip1');
    expect(useTripStore.getState().trips).toHaveLength(0);
  });

  it('recalculates totalBudget from dayBudgets', async () => {
    const { useTripStore } = await import('../stores/tripStore');
    const trip = makeMockTrip('trip2');
    useTripStore.getState().addTrip(trip);
    useTripStore.getState().recalculateTotalBudget('trip2');
    // dayBudgets sum: 100 + 150 = 250
    expect(useTripStore.getState().trips[0].totalBudget).toBe(250);
  });
});

// ─── Planner Store ────────────────────────────────────────────────────────────
describe('usePlannerStore', () => {
  beforeEach(() => resetAllStores());

  const makeItem = (id: string): import('../shared/types').ScheduleItem => ({
    id,
    dayNumber: 1,
    time: '10:00',
    name: 'Zoo Visit',
    cost: 25,
    type: 'activity',
  });

  it('adds an item to a day', async () => {
    const { usePlannerStore } = await import('../stores/plannerStore');
    usePlannerStore.getState().setDays([
      { dayNumber: 1, date: '2026-06-01', items: [], dayBudget: 100, isComplete: false },
    ]);
    usePlannerStore.getState().addItemToDay(1, makeItem('i1'));
    expect(usePlannerStore.getState().days[0].items).toHaveLength(1);
  });

  it('removes an item from a day', async () => {
    const { usePlannerStore } = await import('../stores/plannerStore');
    usePlannerStore.getState().setDays([
      { dayNumber: 1, date: '2026-06-01', items: [makeItem('i1')], dayBudget: 100, isComplete: false },
    ]);
    usePlannerStore.getState().removeItem(1, 'i1');
    expect(usePlannerStore.getState().days[0].items).toHaveLength(0);
  });

  it('swaps an item', async () => {
    const { usePlannerStore } = await import('../stores/plannerStore');
    const original = makeItem('i1');
    const replacement = { ...makeItem('i2'), name: 'Aquarium' };
    usePlannerStore.getState().setDays([
      { dayNumber: 1, date: '2026-06-01', items: [original], dayBudget: 100, isComplete: false },
    ]);
    usePlannerStore.getState().swapItem(1, 'i1', replacement);
    expect(usePlannerStore.getState().days[0].items[0].name).toBe('Aquarium');
  });

  it('calculates day budget correctly', async () => {
    const { usePlannerStore } = await import('../stores/plannerStore');
    const items = [
      { ...makeItem('i1'), cost: 25 },
      { ...makeItem('i2'), cost: 40 },
    ];
    usePlannerStore.getState().setDays([
      { dayNumber: 1, date: '2026-06-01', items, dayBudget: 65, isComplete: false },
    ]);
    expect(usePlannerStore.getState().getDayBudget(1)).toBe(65);
  });
});

// ─── Builder Store ────────────────────────────────────────────────────────────
describe('useBuilderStore', () => {
  beforeEach(() => resetAllStores());

  it('defaults to ai-generated mode', async () => {
    const { useBuilderStore } = await import('../stores/builderStore');
    expect(useBuilderStore.getState().mode).toBe('ai-generated');
  });

  it('switches to manual mode', async () => {
    const { useBuilderStore } = await import('../stores/builderStore');
    useBuilderStore.getState().setMode('manual');
    expect(useBuilderStore.getState().mode).toBe('manual');
  });

  it('applies autism filters from special circumstances', async () => {
    const { useBuilderStore } = await import('../stores/builderStore');
    useBuilderStore.getState().applyFiltersFromCircumstances({
      autism: true,
      adhd: false,
      sensory: false,
      wheelchair: false,
      stroller: false,
      allergies: { enabled: false, details: '' },
    });
    const { activeFilters } = useBuilderStore.getState();
    expect(activeFilters.autismCertified).toBe(true);
    expect(activeFilters.maxSensoryLevel).toBe('Low');
  });

  it('opens and closes alternative picker', async () => {
    const { useBuilderStore } = await import('../stores/builderStore');
    const alt: import('../shared/types').ScheduleItem = {
      id: 'a1',
      dayNumber: 1,
      time: '14:00',
      name: 'Science Museum',
      cost: 20,
      type: 'activity',
    };
    useBuilderStore.getState().openAlternativePicker([alt]);
    expect(useBuilderStore.getState().isBottomSheetOpen).toBe(true);
    expect(useBuilderStore.getState().alternatives).toHaveLength(1);

    useBuilderStore.getState().closeAlternativePicker();
    expect(useBuilderStore.getState().isBottomSheetOpen).toBe(false);
    expect(useBuilderStore.getState().alternatives).toHaveLength(0);
  });
});

// ─── Profile Store ────────────────────────────────────────────────────────────
describe('useProfileStore', () => {
  beforeEach(() => resetAllStores());

  it('updates default special circumstances', async () => {
    const { useProfileStore } = await import('../stores/profileStore');
    const mockProfile = {
      uid: 'u1',
      email: 'test@example.com',
      defaultSpecialCircumstances: {
        autism: false,
        adhd: false,
        sensory: false,
        wheelchair: false,
        stroller: false,
        allergies: { enabled: false, details: '' },
      },
      subscriptionTier: 'free' as const,
      leanBackModeEnabled: false,
      createdAt: new Date().toISOString(),
    };
    useProfileStore.getState().setProfile(mockProfile);
    useProfileStore.getState().updateDefaultCircumstances({
      autism: true,
      wheelchair: true,
    });
    const { profile } = useProfileStore.getState();
    expect(profile?.defaultSpecialCircumstances.autism).toBe(true);
    expect(profile?.defaultSpecialCircumstances.wheelchair).toBe(true);
    expect(profile?.defaultSpecialCircumstances.adhd).toBe(false);
  });

  it('toggles lean-back mode', async () => {
    const { useProfileStore } = await import('../stores/profileStore');
    const mockProfile = {
      uid: 'u1',
      email: 'g@example.com',
      defaultSpecialCircumstances: {
        autism: false,
        adhd: false,
        sensory: false,
        wheelchair: false,
        stroller: false,
        allergies: { enabled: false, details: '' },
      },
      subscriptionTier: 'free' as const,
      leanBackModeEnabled: false,
      createdAt: new Date().toISOString(),
    };
    useProfileStore.getState().setProfile(mockProfile);
    useProfileStore.getState().setLeanBackMode(true);
    expect(useProfileStore.getState().profile?.leanBackModeEnabled).toBe(true);
  });
});


// ─── Auth Store ───────────────────────────────────────────────────────────────
