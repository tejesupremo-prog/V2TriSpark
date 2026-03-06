// src/__tests__/types.test.ts
// Validates that the core TypeScript types match the spec in the blueprint.
// These are compile-time checks that also run at test time.

import {
  SpecialCircumstances,
  TripStart,
  ScheduleItem,
  DayPlan,
  Trip,
  SparkRating,
} from '../shared/types';

describe('Core TypeScript Types', () => {
  it('SpecialCircumstances has all required fields', () => {
    const sc: SpecialCircumstances = {
      autism: false,
      adhd: true,
      sensory: false,
      wheelchair: false,
      stroller: true,
      allergies: { enabled: true, details: 'peanuts, tree nuts' },
    };
    expect(sc.autism).toBe(false);
    expect(sc.adhd).toBe(true);
    expect(sc.allergies.details).toBe('peanuts, tree nuts');
  });

  it('TripStart captures all anchor fields', () => {
    const tripStart: TripStart = {
      startDate: '2026-07-04',
      startTime: '09:00',
      startLocation: 'Orlando, FL',
      startLat: 28.5384,
      startLng: -81.3789,
      totalDays: 5,
    };
    expect(tripStart.totalDays).toBe(5);
    expect(tripStart.startTime).toBe('09:00');
  });

  it('TripStart totalDays accepts 1–14', () => {
    const makeStart = (days: number): TripStart => ({
      startDate: '2026-07-01',
      startTime: '10:00',
      startLocation: 'Test City',
      startLat: 0,
      startLng: 0,
      totalDays: days,
    });
    expect(makeStart(1).totalDays).toBe(1);
    expect(makeStart(14).totalDays).toBe(14);
  });

  it('ScheduleItem has correct type union', () => {
    const item: ScheduleItem = {
      id: 'abc-123',
      dayNumber: 1,
      time: '10:00',
      endTime: '11:30',
      name: 'Universal Studios',
      cost: 120,
      type: 'activity',
      sensory: 'High',
      autismCertified: false,
      isCustom: false,
    };
    expect(item.type).toBe('activity');
    expect(item.sensory).toBe('High');
  });

  it('DayPlan links items to a day', () => {
    const item: ScheduleItem = {
      id: 'i1',
      dayNumber: 1,
      time: '09:00',
      name: 'Breakfast',
      cost: 30,
      type: 'food',
    };
    const day: DayPlan = {
      dayNumber: 1,
      date: '2026-07-04',
      items: [item],
      dayBudget: 200,
      isComplete: false,
    };
    expect(day.items).toHaveLength(1);
    expect(day.dayBudget).toBe(200);
  });

  it('SparkRating enforces 1–5 rating range via type', () => {
    const rating: SparkRating = {
      id: 'r1',
      tripId: 'trip1',
      activityId: 'act1',
      userId: 'u1',
      rating: 4,
      comment: 'Great experience!',
      verifiedCompletion: true,
      createdAt: new Date().toISOString(),
    };
    expect(rating.rating).toBe(4);
    expect(rating.verifiedCompletion).toBe(true);
  });

  it('Trip totalBudget should equal sum of dayBudgets', () => {
    const days: DayPlan[] = [
      { dayNumber: 1, date: '2026-07-04', items: [], dayBudget: 100, isComplete: false },
      { dayNumber: 2, date: '2026-07-05', items: [], dayBudget: 150, isComplete: false },
      { dayNumber: 3, date: '2026-07-06', items: [], dayBudget: 200, isComplete: false },
    ];
    const totalBudget = days.reduce((sum, d) => sum + d.dayBudget, 0);
    const trip: Trip = {
      id: 'trip1',
      userId: 'u1',
      title: 'Orlando Summer',
      mode: 'ai-generated',
      tripStart: {
        startDate: '2026-07-04',
        startTime: '09:00',
        startLocation: 'Orlando, FL',
        startLat: 28.5384,
        startLng: -81.3789,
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
      days,
      totalBudget,
      currency: 'USD',
      status: 'planning',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    expect(trip.totalBudget).toBe(450);
  });
});
