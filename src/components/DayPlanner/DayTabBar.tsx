// src/components/DayPlanner/DayTabBar.tsx
// Horizontal scrollable tab bar for selecting the active day.
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { DayPlan } from '@shared/types';

interface DayTabBarProps {
  days: DayPlan[];
  activeDayNumber: number;
  onSelectDay: (dayNumber: number) => void;
}

function shortDate(dateStr: string): string {
  if (!dateStr) return '';
  const [, month, day] = dateStr.split('-');
  return `${parseInt(month)}/${parseInt(day)}`;
}

export function DayTabBar({ days, activeDayNumber, onSelectDay }: DayTabBarProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {days.map((day) => {
          const isActive = day.dayNumber === activeDayNumber;
          return (
            <TouchableOpacity
              key={day.dayNumber}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => onSelectDay(day.dayNumber)}
            >
              <Text style={[styles.dayNum, isActive && styles.dayNumActive]}>
                Day {day.dayNumber}
              </Text>
              <Text style={[styles.date, isActive && styles.dateActive]}>
                {shortDate(day.date)}
              </Text>
              {day.isComplete && (
                <View style={styles.completeDot} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    minWidth: 70,
  },
  tabActive: {
    backgroundColor: '#FF6B35',
  },
  dayNum: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
  },
  dayNumActive: {
    color: '#FFFFFF',
  },
  date: {
    fontSize: 11,
    color: '#AAA',
    marginTop: 2,
  },
  dateActive: {
    color: 'rgba(255,255,255,0.8)',
  },
  completeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2ECC71',
    marginTop: 4,
  },
});
