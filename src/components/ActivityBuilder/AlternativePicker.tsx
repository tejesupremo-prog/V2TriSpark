// src/components/ActivityBuilder/AlternativePicker.tsx
// Bottom sheet that shows AI-suggested swaps for a specific time slot.
// Uses @gorhom/bottom-sheet for a native-feeling sheet.
import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import BottomSheet, {
  BottomSheetView,
  BottomSheetFlatList,
} from '@gorhom/bottom-sheet';
import { ScheduleItem } from '@shared/types';
import { ActivityCard } from './ActivityCard';

interface AlternativePickerProps {
  alternatives: ScheduleItem[];
  isVisible: boolean;
  onSelect: (item: ScheduleItem) => void;
  onClose: () => void;
}

export function AlternativePicker({
  alternatives,
  isVisible,
  onSelect,
  onClose,
}: AlternativePickerProps) {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['50%', '85%'], []);

  const handleClose = useCallback(() => {
    sheetRef.current?.close();
    onClose();
  }, [onClose]);

  const renderItem = useCallback(
    ({ item }: { item: ScheduleItem }) => (
      <ActivityCard
        item={item}
        onPress={() => {
          onSelect(item);
          handleClose();
        }}
      />
    ),
    [onSelect, handleClose],
  );

  if (!isVisible) return null;

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      enablePanDownToClose
      onClose={onClose}
      backgroundStyle={styles.sheetBackground}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetView style={styles.header}>
        <Text style={styles.title}>Swap Activity ✨</Text>
        <Text style={styles.subtitle}>
          {alternatives.length} alternative{alternatives.length !== 1 ? 's' : ''} found
        </Text>
        <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </BottomSheetView>

      <BottomSheetFlatList
        data={alternatives}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  handle: {
    backgroundColor: '#E0E0E0',
    width: 40,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  closeButton: {
    position: 'absolute',
    top: 4,
    right: 20,
    padding: 8,
  },
  closeText: {
    fontSize: 18,
    color: '#888',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
});
