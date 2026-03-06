// src/components/TripStartWizard/StepDatePicker.tsx
// Step 1: Start Date — no past dates allowed
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';

interface StepDatePickerProps {
  value: string;         // YYYY-MM-DD
  onChange: (date: string) => void;
}

function formatDisplay(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function toISODate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Simple inline calendar for cross-platform support
export function StepDatePicker({ value, onChange }: StepDatePickerProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const monthName = new Date(viewYear, viewMonth).toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonth = useCallback(() => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }, [viewMonth]);

  const nextMonth = useCallback(() => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }, [viewMonth]);

  const selectDay = useCallback(
    (day: number) => {
      const selected = new Date(viewYear, viewMonth, day);
      selected.setHours(0, 0, 0, 0);
      if (selected < today) return;   // no past dates
      onChange(toISODate(selected));
    },
    [viewYear, viewMonth, today, onChange],
  );

  const cells: (number | null)[] = [
    ...Array<null>(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  // Pad to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>When does the adventure begin?</Text>
      {value ? (
        <Text style={styles.selectedDisplay}>{formatDisplay(value)}</Text>
      ) : (
        <Text style={styles.placeholder}>Select a start date</Text>
      )}

      {/* Month navigation */}
      <View style={styles.monthHeader}>
        <TouchableOpacity onPress={prevMonth} style={styles.navButton}>
          <Text style={styles.navArrow}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthLabel}>{monthName}</Text>
        <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
          <Text style={styles.navArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {/* Day-of-week headers */}
      <View style={styles.weekRow}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <Text key={d} style={styles.weekDay}>
            {d}
          </Text>
        ))}
      </View>

      {/* Calendar grid */}
      <View style={styles.grid}>
        {cells.map((day, idx) => {
          if (day === null) {
            return <View key={`e-${idx}`} style={styles.cell} />;
          }
          const cellDate = new Date(viewYear, viewMonth, day);
          cellDate.setHours(0, 0, 0, 0);
          const isPast = cellDate < today;
          const cellStr = toISODate(cellDate);
          const isSelected = cellStr === value;

          return (
            <TouchableOpacity
              key={cellStr}
              style={[
                styles.cell,
                isSelected && styles.cellSelected,
                isPast && styles.cellDisabled,
              ]}
              onPress={() => selectDay(day)}
              disabled={isPast}
            >
              <Text
                style={[
                  styles.cellText,
                  isSelected && styles.cellTextSelected,
                  isPast && styles.cellTextDisabled,
                ]}
              >
                {day}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const CELL_SIZE = 40;

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  selectedDisplay: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: '600',
    marginBottom: 24,
  },
  placeholder: {
    fontSize: 16,
    color: '#AAA',
    marginBottom: 24,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  navButton: {
    padding: 8,
  },
  navArrow: {
    fontSize: 24,
    color: '#FF6B35',
    lineHeight: 24,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 4,
  },
  weekDay: {
    width: CELL_SIZE,
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 1,
    borderRadius: CELL_SIZE / 2,
  },
  cellSelected: {
    backgroundColor: '#FF6B35',
  },
  cellDisabled: {
    opacity: 0.3,
  },
  cellText: {
    fontSize: 15,
    color: '#1A1A2E',
  },
  cellTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cellTextDisabled: {
    color: '#CCC',
  },
});
