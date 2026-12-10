import React from 'react';
import { ScrollView, Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, RADII } from '../theme/colors';

export const REGIONS = [
  { label: 'All', value: 'All' },
  { label: 'Africa', value: 'Africa' },
  { label: 'Americas', value: 'Americas' },
  { label: 'Asia', value: 'Asia' },
  { label: 'Europe', value: 'Europe' },
  { label: 'Oceania', value: 'Oceania' },
  { label: 'Antarctica', value: 'Antarctica' },
];

export default function RegionFilter({ selectedRegion, onSelect }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {REGIONS.map((region) => {
        const selected = selectedRegion === region.value;
        return (
          <Pressable
            key={region.value}
            onPress={() => onSelect(region.value)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{region.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 2, paddingRight: 20, gap: 8 },
  chip: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: RADII.pill, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  chipSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextSelected: { color: COLORS.background },
  pressed: { opacity: 0.7 },
});
