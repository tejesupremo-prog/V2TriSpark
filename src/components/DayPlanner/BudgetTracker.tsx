// src/components/DayPlanner/BudgetTracker.tsx
// Live Budget Tracker — shows spent vs. day budget with real-time bar.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { DayPlan } from '@shared/types';

interface BudgetTrackerProps {
  day: DayPlan;
}

export function BudgetTracker({ day }: BudgetTrackerProps) {
  const spent = day.items.reduce((sum, item) => sum + item.cost, 0);
  const budget = day.dayBudget;
  const percentage = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const isOver = spent > budget;

  const barColor = isOver ? '#E74C3C' : percentage > 0.8 ? '#F39C12' : '#2ECC71';

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View>
          <Text style={styles.label}>Day {day.dayNumber} Budget</Text>
          <Text style={styles.dates}>{day.date}</Text>
        </View>
        <View style={styles.amounts}>
          <Text style={[styles.spent, isOver && styles.spentOver]}>
            ${spent.toFixed(2)}
          </Text>
          <Text style={styles.budget}> / ${budget.toFixed(2)}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.barTrack}>
        <View
          style={[
            styles.barFill,
            { width: `${percentage * 100}%`, backgroundColor: barColor },
          ]}
        />
      </View>

      {isOver && (
        <Text style={styles.warningText}>
          ⚠️ Over budget by ${(spent - budget).toFixed(2)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  dates: {
    fontSize: 11,
    color: '#AAA',
    marginTop: 2,
  },
  amounts: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  spent: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A2E',
  },
  spentOver: {
    color: '#E74C3C',
  },
  budget: {
    fontSize: 14,
    color: '#AAA',
    fontWeight: '500',
  },
  barTrack: {
    height: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  warningText: {
    fontSize: 12,
    color: '#E74C3C',
    fontWeight: '600',
    marginTop: 6,
  },
});
