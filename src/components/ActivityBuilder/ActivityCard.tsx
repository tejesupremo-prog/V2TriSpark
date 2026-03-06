// src/components/ActivityBuilder/ActivityCard.tsx
// A rich card for a ScheduleItem — shows name, type, time, cost, and
// accessibility badges.
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ScheduleItem } from '@shared/types';

interface ActivityCardProps {
  item: ScheduleItem;
  onPress?: () => void;
  onSwap?: () => void;
  onRemove?: () => void;
  isReadOnly?: boolean;
}

const TYPE_COLORS: Record<ScheduleItem['type'], string> = {
  activity: '#4ECDC4',
  food: '#FFE66D',
  transport: '#A8DADC',
  lodging: '#C3A6D0',
  break: '#95E1D3',
};

const TYPE_ICONS: Record<ScheduleItem['type'], string> = {
  activity: '🎡',
  food: '🍽️',
  transport: '🚗',
  lodging: '🏨',
  break: '☕',
};

const SENSORY_COLORS: Record<string, string> = {
  Low: '#2ECC71',
  Medium: '#F39C12',
  High: '#E74C3C',
};

export function ActivityCard({
  item,
  onPress,
  onSwap,
  onRemove,
  isReadOnly = false,
}: ActivityCardProps) {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      {/* Left accent bar */}
      <View
        style={[styles.accentBar, { backgroundColor: TYPE_COLORS[item.type] }]}
      />

      <View style={styles.content}>
        {/* Time row */}
        <View style={styles.timeRow}>
          <Text style={styles.time}>{item.time}</Text>
          {item.endTime ? (
            <Text style={styles.endTime}> → {item.endTime}</Text>
          ) : null}
          <View style={styles.typePill}>
            <Text style={styles.typeText}>
              {TYPE_ICONS[item.type]} {item.type}
            </Text>
          </View>
        </View>

        {/* Name */}
        <Text style={styles.name}>{item.name}</Text>

        {/* Badge row */}
        <View style={styles.badgeRow}>
          {/* Cost */}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              ${item.cost.toFixed(2)}
            </Text>
          </View>

          {/* Sensory level */}
          {item.sensory ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: SENSORY_COLORS[item.sensory] + '22' },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: SENSORY_COLORS[item.sensory] },
                ]}
              >
                Sensory: {item.sensory}
              </Text>
            </View>
          ) : null}

          {/* Autism certified */}
          {item.autismCertified ? (
            <View style={[styles.badge, styles.certifiedBadge]}>
              <Text style={styles.certifiedText}>✓ Autism Certified</Text>
            </View>
          ) : null}

          {/* Custom item badge */}
          {item.isCustom ? (
            <View style={[styles.badge, styles.customBadge]}>
              <Text style={styles.customText}>Custom</Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Action buttons */}
      {!isReadOnly && (
        <View style={styles.actions}>
          {onSwap ? (
            <TouchableOpacity style={styles.actionBtn} onPress={onSwap}>
              <Text style={styles.actionIcon}>⇄</Text>
            </TouchableOpacity>
          ) : null}
          {onRemove ? (
            <TouchableOpacity
              style={[styles.actionBtn, styles.removeBtn]}
              onPress={onRemove}
            >
              <Text style={styles.removeIcon}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    marginVertical: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  accentBar: {
    width: 6,
  },
  content: {
    flex: 1,
    padding: 12,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 6,
  },
  time: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FF6B35',
  },
  endTime: {
    fontSize: 12,
    color: '#AAA',
  },
  typePill: {
    marginLeft: 'auto',
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  typeText: {
    fontSize: 11,
    color: '#666',
    textTransform: 'capitalize',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    fontSize: 11,
    color: '#555',
    fontWeight: '600',
  },
  certifiedBadge: {
    backgroundColor: '#E8F8F0',
  },
  certifiedText: {
    fontSize: 11,
    color: '#2ECC71',
    fontWeight: '700',
  },
  customBadge: {
    backgroundColor: '#EEF2FF',
  },
  customText: {
    fontSize: 11,
    color: '#6B7EFF',
    fontWeight: '600',
  },
  actions: {
    justifyContent: 'center',
    paddingRight: 12,
    gap: 8,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 16,
    color: '#555',
  },
  removeBtn: {
    backgroundColor: '#FFF0F0',
  },
  removeIcon: {
    fontSize: 12,
    color: '#E74C3C',
    fontWeight: '700',
  },
});
