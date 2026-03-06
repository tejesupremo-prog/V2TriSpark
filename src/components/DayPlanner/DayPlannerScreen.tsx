// src/components/DayPlanner/DayPlannerScreen.tsx
// Main Day-by-Day Planner screen — shows the list of days, lets users
// navigate between them, and supports drag-to-reorder via Reanimated.
import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { DayPlan, ScheduleItem } from '@shared/types';
import { usePlannerStore } from '@stores/plannerStore';
import { useBuilderStore } from '@stores/builderStore';
import { ActivityCard } from '@components/ActivityBuilder/ActivityCard';
import { PlaceholderCard } from '@components/ActivityBuilder/PlaceholderCard';
import { AlternativePicker } from '@components/ActivityBuilder/AlternativePicker';
import { BudgetTracker } from './BudgetTracker';
import { DayTabBar } from './DayTabBar';

interface DayPlannerScreenProps {
  tripId: string;
  isReadOnly?: boolean;
}

export function DayPlannerScreen({
  tripId,
  isReadOnly = false,
}: DayPlannerScreenProps) {
  const {
    days,
    activeDayNumber,
    setActiveDay,
    removeItem,
    swapItem,
  } = usePlannerStore();
  const {
    alternatives,
    isBottomSheetOpen,
    openAlternativePicker,
    closeAlternativePicker,
    selectedSlot,
    selectSlot,
  } = useBuilderStore();

  const activeDay: DayPlan | undefined = days.find(
    (d) => d.dayNumber === activeDayNumber,
  );

  const handleSwap = useCallback(
    (item: ScheduleItem) => {
      if (item.alternatives && item.alternatives.length > 0) {
        openAlternativePicker(item.alternatives);
        selectSlot(item.dayNumber, item.time);
      }
    },
    [openAlternativePicker, selectSlot],
  );

  const handleAlternativeSelect = useCallback(
    (replacement: ScheduleItem) => {
      if (!selectedSlot) return;
      const targetItem = activeDay?.items.find(
        (i) => i.time === selectedSlot.time,
      );
      if (targetItem) {
        swapItem(activeDayNumber, targetItem.id, replacement);
      }
    },
    [selectedSlot, activeDay, activeDayNumber, swapItem],
  );

  const handleAddItem = useCallback(
    (time: string, type: ScheduleItem['type'], dayNumber: number) => {
      selectSlot(dayNumber, time);
      // Navigation to the activity search screen would happen here
    },
    [selectSlot],
  );

  if (!activeDay) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No days planned yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Day tab bar */}
      <DayTabBar
        days={days}
        activeDayNumber={activeDayNumber}
        onSelectDay={setActiveDay}
      />

      {/* Live Budget Tracker */}
      <BudgetTracker day={activeDay} />

      {/* Activity list */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.dayTitle}>
          Day {activeDay.dayNumber} — {activeDay.date}
        </Text>

        {activeDay.items.map((item) => (
          <ActivityCard
            key={item.id}
            item={item}
            isReadOnly={isReadOnly}
            onSwap={isReadOnly ? undefined : () => handleSwap(item)}
            onRemove={
              isReadOnly
                ? undefined
                : () => removeItem(activeDayNumber, item.id)
            }
          />
        ))}

        {/* Show placeholder cards for empty slots if not read-only */}
        {!isReadOnly && activeDay.items.length === 0 && (
          <>
            <PlaceholderCard
              time="08:00"
              type="food"
              dayNumber={activeDayNumber}
              onAdd={handleAddItem}
            />
            <PlaceholderCard
              time="10:00"
              type="activity"
              dayNumber={activeDayNumber}
              onAdd={handleAddItem}
            />
            <PlaceholderCard
              time="12:30"
              type="food"
              dayNumber={activeDayNumber}
              onAdd={handleAddItem}
            />
            <PlaceholderCard
              time="14:00"
              type="activity"
              dayNumber={activeDayNumber}
              onAdd={handleAddItem}
            />
            <PlaceholderCard
              time="19:00"
              type="food"
              dayNumber={activeDayNumber}
              onAdd={handleAddItem}
            />
          </>
        )}

        {/* Add more button */}
        {!isReadOnly && activeDay.items.length > 0 && (
          <PlaceholderCard
            time={getNextSlotTime(activeDay.items)}
            type="activity"
            dayNumber={activeDayNumber}
            onAdd={handleAddItem}
          />
        )}
      </ScrollView>

      {/* AlternativePicker bottom sheet */}
      <AlternativePicker
        alternatives={alternatives}
        isVisible={isBottomSheetOpen}
        onSelect={handleAlternativeSelect}
        onClose={closeAlternativePicker}
      />
    </View>
  );
}

/** Suggest the next empty time slot after the last scheduled item. */
function getNextSlotTime(items: ScheduleItem[]): string {
  if (items.length === 0) return '09:00';
  const last = items[items.length - 1];
  const [h, m] = (last.endTime ?? last.time).split(':').map(Number);
  const totalMinutes = h * 60 + m + 60;
  const nextH = Math.floor(totalMinutes / 60) % 24;
  const nextM = totalMinutes % 60;
  return `${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#AAA',
    fontSize: 16,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingBottom: 100,
    paddingTop: 8,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
});
