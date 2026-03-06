// src/components/ActivityBuilder/PlaceholderCard.tsx
// Dashed-border CTA for empty lunch / dinner / activity slots.
// Tapping opens the Activity Builder or AlternativePicker.
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ScheduleItem } from '@shared/types';

interface PlaceholderCardProps {
  time: string;
  type: ScheduleItem['type'];
  dayNumber: number;
  onAdd: (time: string, type: ScheduleItem['type'], dayNumber: number) => void;
}

const TYPE_LABELS: Record<ScheduleItem['type'], string> = {
  activity: 'Add Activity',
  food: 'Add Food Stop',
  transport: 'Add Transport',
  lodging: 'Add Lodging',
  break: 'Add Break',
};

const TYPE_ICONS: Record<ScheduleItem['type'], string> = {
  activity: '🎡',
  food: '🍽️',
  transport: '🚗',
  lodging: '🏨',
  break: '☕',
};

export function PlaceholderCard({
  time,
  type,
  dayNumber,
  onAdd,
}: PlaceholderCardProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onAdd(time, type, dayNumber)}
      activeOpacity={0.7}
    >
      <View style={styles.inner}>
        <Text style={styles.icon}>{TYPE_ICONS[type]}</Text>
        <View style={styles.textGroup}>
          <Text style={styles.timeLabel}>{time}</Text>
          <Text style={styles.ctaText}>{TYPE_LABELS[type]}</Text>
        </View>
        <View style={styles.addButton}>
          <Text style={styles.addIcon}>＋</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    borderColor: '#FF6B35',
    borderStyle: 'dashed',
    borderRadius: 14,
    marginHorizontal: 16,
    marginVertical: 6,
    backgroundColor: '#FFF8F5',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  icon: {
    fontSize: 24,
  },
  textGroup: {
    flex: 1,
  },
  timeLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  ctaText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF6B35',
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addIcon: {
    color: '#FFFFFF',
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '600',
  },
});
