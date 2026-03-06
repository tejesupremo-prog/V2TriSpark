// app/trip-wizard.tsx
// Full-screen Trip Start Wizard — launched as a modal from the home screen.
import React, { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { TripStartWizard } from '@components/TripStartWizard';
import { useTripStore } from '@stores/tripStore';
import { TripStart } from '@shared/types';

export default function TripWizardScreen() {
  const router = useRouter();
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const { setTripStart } = useTripStore();

  const handleComplete = useCallback(
    (tripStart: TripStart) => {
      if (tripId) {
        setTripStart(tripId, tripStart);
        router.push(`/trip/${tripId}/planner`);
      } else {
        router.back();
      }
    },
    [tripId, setTripStart, router],
  );

  const handleCancel = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <View style={styles.container}>
      <TripStartWizard
        totalDays={7}
        onComplete={handleComplete}
        onCancel={handleCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
