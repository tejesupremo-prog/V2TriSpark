// src/components/TripStartWizard/StepLocationPicker.tsx
// Step 3: Starting Location — Google Places Autocomplete
import React, { useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import {
  GooglePlacesAutocomplete,
  GooglePlacesAutocompleteRef,
} from 'react-native-google-places-autocomplete';
import Constants from 'expo-constants';

interface StepLocationPickerProps {
  value: string;
  onChange: (address: string, lat: number, lng: number) => void;
}

const GOOGLE_PLACES_API_KEY =
  (Constants.expoConfig?.extra as Record<string, string> | undefined)
    ?.GOOGLE_PLACES_API_KEY ?? '';

export function StepLocationPicker({
  value,
  onChange,
}: StepLocationPickerProps) {
  const autocompleteRef = useRef<GooglePlacesAutocompleteRef>(null);

  const handleSelect = useCallback(
    (
      _data: unknown,
      detail: {
        formatted_address: string;
        geometry: { location: { lat: number; lng: number } };
      } | null,
    ) => {
      if (!detail) return;
      const address = detail.formatted_address;
      const lat = detail.geometry.location.lat;
      const lng = detail.geometry.location.lng;
      onChange(address, lat, lng);
    },
    [onChange],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Where are you starting from?</Text>
      <Text style={styles.subtitle}>
        Enter your home, hotel, or any departure point.
      </Text>

      {value ? (
        <View style={styles.selectedBadge}>
          <Text style={styles.selectedText}>📍 {value}</Text>
        </View>
      ) : null}

      <GooglePlacesAutocomplete
        ref={autocompleteRef}
        placeholder="Search address or place..."
        fetchDetails
        onPress={handleSelect}
        query={{
          key: GOOGLE_PLACES_API_KEY,
          language: 'en',
        }}
        styles={{
          container: styles.autocompleteContainer,
          textInputContainer: styles.inputContainer,
          textInput: styles.input,
          listView: styles.listView,
          row: styles.row,
          description: styles.description,
        }}
        renderRightButton={() => <ActivityIndicator style={{ display: 'none' }} />}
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
    fontSize: 14,
  },
  autocompleteContainer: {
    flex: 1,
    zIndex: 10,
  },
  inputContainer: {
    backgroundColor: 'transparent',
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    fontSize: 16,
    paddingHorizontal: 16,
    height: 52,
    color: '#1A1A2E',
    backgroundColor: '#FAFAFA',
  },
  listView: {
    borderRadius: 12,
    marginTop: 4,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  description: {
    fontSize: 14,
    color: '#333',
  },
});
