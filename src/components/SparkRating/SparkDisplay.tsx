// src/components/SparkRating/SparkDisplay.tsx
// Read-only display of average Sparks rating.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SparkRating } from '@shared/types';

interface SparkDisplayProps {
  ratings: SparkRating[];
  size?: 'small' | 'medium' | 'large';
}

export function SparkDisplay({ ratings, size = 'medium' }: SparkDisplayProps) {
  if (ratings.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={[styles.noRating, sizeStyles[size].noRating]}>
          No ratings yet
        </Text>
      </View>
    );
  }

  const avg = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
  const filled = Math.round(avg);

  return (
    <View style={styles.container}>
      <View style={styles.sparkRow}>
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <Text
            key={n}
            style={[
              sizeStyles[size].spark,
              { opacity: n <= filled ? 1 : 0.2 },
            ]}
          >
            ✨
          </Text>
        ))}
      </View>
      <Text style={[styles.avgText, sizeStyles[size].avgText]}>
        {avg.toFixed(1)} ({ratings.length} review{ratings.length !== 1 ? 's' : ''})
      </Text>
    </View>
  );
}

const sizeStyles = {
  small: {
    spark: { fontSize: 14 } as const,
    avgText: { fontSize: 11 } as const,
    noRating: { fontSize: 11 } as const,
  },
  medium: {
    spark: { fontSize: 22 } as const,
    avgText: { fontSize: 13 } as const,
    noRating: { fontSize: 13 } as const,
  },
  large: {
    spark: { fontSize: 32 } as const,
    avgText: { fontSize: 16 } as const,
    noRating: { fontSize: 16 } as const,
  },
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  sparkRow: {
    flexDirection: 'row',
    gap: 2,
  },
  avgText: {
    color: '#888',
    marginTop: 4,
  },
  noRating: {
    color: '#CCC',
    fontStyle: 'italic',
  },
});
