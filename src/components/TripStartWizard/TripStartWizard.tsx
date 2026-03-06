// src/components/TripStartWizard/TripStartWizard.tsx
// 3-step wizard to capture the trip's "anchor" date, time, and location.
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { TripStart } from '@shared/types';
import { StepDatePicker } from './StepDatePicker';
import { StepTimePicker } from './StepTimePicker';
import { StepLocationPicker } from './StepLocationPicker';

interface TripStartWizardProps {
  totalDays: number;
  onComplete: (tripStart: TripStart) => void;
  onCancel?: () => void;
}

type WizardStep = 1 | 2 | 3;

const STEP_LABELS: Record<WizardStep, string> = {
  1: 'Start Date',
  2: 'Start Time',
  3: 'Starting Location',
};

export function TripStartWizard({
  totalDays,
  onComplete,
  onCancel,
}: TripStartWizardProps) {
  const [step, setStep] = useState<WizardStep>(1);
  const [startDate, setStartDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [location, setLocation] = useState<{
    address: string;
    lat: number;
    lng: number;
  } | null>(null);

  const handleNext = useCallback(() => {
    if (step < 3) {
      setStep((prev) => (prev + 1) as WizardStep);
    }
  }, [step]);

  const handleBack = useCallback(() => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as WizardStep);
    }
  }, [step]);

  const handleFinish = useCallback(() => {
    if (!startDate || !startTime || !location) return;
    onComplete({
      startDate,
      startTime,
      startLocation: location.address,
      startLat: location.lat,
      startLng: location.lng,
      totalDays,
    });
  }, [startDate, startTime, location, totalDays, onComplete]);

  const canProceed =
    (step === 1 && startDate !== '') ||
    (step === 2 && startTime !== '') ||
    (step === 3 && location !== null);

  return (
    <View style={styles.container}>
      {/* Progress indicator */}
      <View style={styles.progressRow}>
        {([1, 2, 3] as WizardStep[]).map((s) => (
          <View
            key={s}
            style={[
              styles.progressDot,
              s === step && styles.progressDotActive,
              s < step && styles.progressDotDone,
            ]}
          />
        ))}
      </View>

      <Text style={styles.stepLabel}>
        Step {step} of 3 — {STEP_LABELS[step]}
      </Text>

      {/* Step content */}
      <View style={styles.stepContent}>
        {step === 1 && (
          <StepDatePicker
            value={startDate}
            onChange={setStartDate}
          />
        )}
        {step === 2 && (
          <StepTimePicker
            value={startTime}
            onChange={setStartTime}
          />
        )}
        {step === 3 && (
          <StepLocationPicker
            value={location?.address ?? ''}
            onChange={(address, lat, lng) =>
              setLocation({ address, lat, lng })
            }
          />
        )}
      </View>

      {/* Navigation buttons */}
      <View style={styles.buttonRow}>
        {step > 1 ? (
          <TouchableOpacity style={styles.secondaryButton} onPress={handleBack}>
            <Text style={styles.secondaryButtonText}>Back</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={onCancel}
          >
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}

        {step < 3 ? (
          <TouchableOpacity
            style={[styles.primaryButton, !canProceed && styles.buttonDisabled]}
            onPress={handleNext}
            disabled={!canProceed}
          >
            <Text style={styles.primaryButtonText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.primaryButton, !canProceed && styles.buttonDisabled]}
            onPress={handleFinish}
            disabled={!canProceed}
          >
            <Text style={styles.primaryButtonText}>Start Planning ✨</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 24,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E0E0E0',
  },
  progressDotActive: {
    backgroundColor: '#FF6B35',
    width: 24,
    borderRadius: 5,
  },
  progressDotDone: {
    backgroundColor: '#FF6B35',
    opacity: 0.5,
  },
  stepLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 32,
  },
  stepContent: {
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#FF6B35',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
