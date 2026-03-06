// src/components/RePlanning/RePlanModal.tsx
// Modal for triggering re-planning in Rain, Late, Ahead, or Emergency modes.
import React, { useCallback, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { RePlanScenario } from '@shared/types';
import { usePlannerStore } from '@stores/plannerStore';
import { useTripStore } from '@stores/tripStore';
import { replanTrip } from '@services/ai/claudeService';

interface RePlanModalProps {
  isVisible: boolean;
  onClose: () => void;
}

interface ScenarioOption {
  scenario: RePlanScenario;
  icon: string;
  label: string;
  description: string;
  color: string;
}

const SCENARIOS: ScenarioOption[] = [
  {
    scenario: 'rain',
    icon: '🌧️',
    label: 'It\'s Raining',
    description: 'Swap outdoor activities for indoor alternatives',
    color: '#5B8DD9',
  },
  {
    scenario: 'late',
    icon: '⏰',
    label: 'Running Late',
    description: 'Compress schedule to get back on track',
    color: '#F39C12',
  },
  {
    scenario: 'ahead',
    icon: '🚀',
    label: 'Ahead of Schedule',
    description: 'Add bonus activities within budget',
    color: '#2ECC71',
  },
  {
    scenario: 'emergency',
    icon: '🆘',
    label: 'Emergency',
    description: 'Cancel remaining activities — find safe route',
    color: '#E74C3C',
  },
];

export function RePlanModal({ isVisible, onClose }: RePlanModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { days, setDays, activeDayNumber } = usePlannerStore();
  const { currentTrip } = useTripStore();

  const handleScenario = useCallback(
    async (scenario: RePlanScenario) => {
      if (!currentTrip) return;

      setIsLoading(true);
      try {
        const activeDay = days.find((d) => d.dayNumber === activeDayNumber);
        const response = await replanTrip({
          tripStart: currentTrip.tripStart,
          specialCircumstances: currentTrip.specialCircumstances,
          budget: currentTrip.totalBudget,
          currency: currentTrip.currency,
          existingItems: activeDay?.items ?? [],
          rePlanScenario: scenario,
        });

        // Merge re-planned days back into the planner
        const updatedDays = days.map((day) => {
          const rePlanned = response.days.find(
            (d) => d.dayNumber === day.dayNumber,
          );
          return rePlanned ?? day;
        });
        setDays(updatedDays);
        onClose();
      } catch (err) {
        Alert.alert(
          'Re-Plan Failed',
          'Could not generate a new plan. Please try again.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [currentTrip, days, activeDayNumber, setDays, onClose],
  );

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Re-Plan Trip ✨</Text>
          <Text style={styles.subtitle}>
            What's happening? We'll adjust your itinerary automatically.
          </Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FF6B35" />
              <Text style={styles.loadingText}>Re-planning your adventure…</Text>
            </View>
          ) : (
            <>
              {SCENARIOS.map((opt) => (
                <TouchableOpacity
                  key={opt.scenario}
                  style={[styles.option, { borderLeftColor: opt.color }]}
                  onPress={() => handleScenario(opt.scenario)}
                >
                  <Text style={styles.optionIcon}>{opt.icon}</Text>
                  <View style={styles.optionText}>
                    <Text style={styles.optionLabel}>{opt.label}</Text>
                    <Text style={styles.optionDesc}>{opt.description}</Text>
                  </View>
                  <Text style={[styles.optionArrow, { color: opt.color }]}>
                    ›
                  </Text>
                </TouchableOpacity>
              ))}
            </>
          )}

          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 24,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderLeftWidth: 5,
    gap: 14,
  },
  optionIcon: {
    fontSize: 28,
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  optionDesc: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  optionArrow: {
    fontSize: 24,
    fontWeight: '700',
  },
  cancelButton: {
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 16,
  },
  loadingText: {
    fontSize: 15,
    color: '#888',
  },
});
