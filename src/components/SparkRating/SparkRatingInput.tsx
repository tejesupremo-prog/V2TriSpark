// src/components/SparkRating/SparkRatingInput.tsx
// Family-verified review system (1–5 ✨) — only available for completed trips.
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SparkRating } from '@shared/types';
import { saveRating } from '@services/firebase/firestore';

interface SparkRatingInputProps {
  tripId: string;
  activityId: string;
  userId: string;
  isTripCompleted: boolean;
  existingRating?: SparkRating;
  onRatingSubmitted?: (rating: SparkRating) => void;
}

export function SparkRatingInput({
  tripId,
  activityId,
  userId,
  isTripCompleted,
  existingRating,
  onRatingSubmitted,
}: SparkRatingInputProps) {
  const [selected, setSelected] = useState<1 | 2 | 3 | 4 | 5>(
    (existingRating?.rating ?? 0) as 1 | 2 | 3 | 4 | 5,
  );
  const [comment, setComment] = useState(existingRating?.comment ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!isTripCompleted) {
      Alert.alert(
        'Trip Not Completed',
        'Sparks ratings are only available after the trip is completed to ensure authentic reviews.',
      );
      return;
    }
    if (selected < 1 || selected > 5) {
      Alert.alert('Select a rating', 'Please tap 1–5 sparks to rate.');
      return;
    }

    setIsSubmitting(true);
    try {
      const rating: SparkRating = {
        id: `${tripId}_${activityId}_${userId}`,
        tripId,
        activityId,
        userId,
        rating: selected,
        comment: comment.trim() || undefined,
        verifiedCompletion: true,
        createdAt: new Date().toISOString(),
      };
      await saveRating(rating);
      onRatingSubmitted?.(rating);
      Alert.alert('Thanks! ✨', 'Your Sparks rating has been saved.');
    } catch (err) {
      Alert.alert('Error', 'Could not save your rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isTripCompleted,
    selected,
    comment,
    tripId,
    activityId,
    userId,
    onRatingSubmitted,
  ]);

  if (!isTripCompleted) {
    return (
      <View style={styles.lockedContainer}>
        <Text style={styles.lockedIcon}>🔒</Text>
        <Text style={styles.lockedText}>
          Sparks ratings unlock after the trip is completed
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rate This Activity</Text>

      {/* Star / Spark row */}
      <View style={styles.sparkRow}>
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <TouchableOpacity
            key={n}
            onPress={() => setSelected(n)}
            style={styles.sparkButton}
          >
            <Text style={[styles.spark, n <= selected && styles.sparkActive]}>
              ✨
            </Text>
            <Text style={styles.sparkNum}>{n}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Comment */}
      <TextInput
        style={styles.commentInput}
        placeholder="Share your family's experience (optional)..."
        placeholderTextColor="#CCC"
        value={comment}
        onChangeText={setComment}
        multiline
        maxLength={300}
      />

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitButton, isSubmitting && styles.submitDisabled]}
        onPress={handleSubmit}
        disabled={isSubmitting}
      >
        <Text style={styles.submitText}>
          {isSubmitting ? 'Saving…' : 'Save Sparks Rating ✨'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  sparkRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  sparkButton: {
    alignItems: 'center',
  },
  spark: {
    fontSize: 32,
    opacity: 0.25,
  },
  sparkActive: {
    opacity: 1,
  },
  sparkNum: {
    fontSize: 11,
    color: '#AAA',
    marginTop: 2,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#333',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  lockedContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  lockedIcon: {
    fontSize: 20,
  },
  lockedText: {
    flex: 1,
    fontSize: 13,
    color: '#888',
    fontStyle: 'italic',
  },
});
