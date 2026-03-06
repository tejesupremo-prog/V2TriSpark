// src/components/TripStartWizard/StepTimePicker.tsx
// Step 2: Start Time — 15-minute increments, 24-hour format
import React, { useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItemInfo,
} from 'react-native';

interface StepTimePickerProps {
  value: string;    // HH:MM (24-hour)
  onChange: (time: string) => void;
}

// Generate all 15-minute slots in a 24-hour day (96 slots)
const TIME_SLOTS: string[] = [];
for (let h = 0; h < 24; h++) {
  for (let m = 0; m < 60; m += 15) {
    TIME_SLOTS.push(
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    );
  }
}

function to12Hour(time: string): string {
  const [hStr, mStr] = time.split(':');
  const h = parseInt(hStr, 10);
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

interface TimeSlotItem {
  slot: string;
  isSelected: boolean;
}

export function StepTimePicker({ value, onChange }: StepTimePickerProps) {
  const listRef = useRef<FlatList<string>>(null);

  const selectedIndex = TIME_SLOTS.indexOf(value);

  useEffect(() => {
    if (selectedIndex >= 0) {
      listRef.current?.scrollToIndex({
        index: selectedIndex,
        animated: false,
        viewPosition: 0.4,
      });
    }
  }, [selectedIndex]);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<string>) => {
      const isSelected = item === value;
      return (
        <TouchableOpacity
          style={[styles.slot, isSelected && styles.slotSelected]}
          onPress={() => onChange(item)}
        >
          <Text style={[styles.slotTime, isSelected && styles.slotTimeSelected]}>
            {to12Hour(item)}
          </Text>
          <Text style={[styles.slot24, isSelected && styles.slot24Selected]}>
            {item}
          </Text>
        </TouchableOpacity>
      );
    },
    [value, onChange],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>What time does Day 1 start?</Text>
      <Text style={styles.subtitle}>
        This sets the anchor for all transport and activity timing.
      </Text>

      {value ? (
        <View style={styles.selectedBadge}>
          <Text style={styles.selectedText}>
            ✓ {to12Hour(value)} ({value})
          </Text>
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        data={TIME_SLOTS}
        keyExtractor={(item) => item}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        getItemLayout={(_, index) => ({
          length: 56,
          offset: 56 * index,
          index,
        })}
        style={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  selectedBadge: {
    backgroundColor: '#FFF3EE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  selectedText: {
    color: '#FF6B35',
    fontWeight: '600',
    fontSize: 15,
  },
  list: {
    flex: 1,
  },
  slot: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderRadius: 10,
    marginBottom: 2,
  },
  slotSelected: {
    backgroundColor: '#FF6B35',
  },
  slotTime: {
    fontSize: 17,
    color: '#1A1A2E',
    fontWeight: '500',
  },
  slotTimeSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  slot24: {
    fontSize: 13,
    color: '#AAA',
  },
  slot24Selected: {
    color: 'rgba(255,255,255,0.7)',
  },
});
