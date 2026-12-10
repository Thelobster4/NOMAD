import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../../theme/colors';

function money(value) {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(Number(value) || 0);
}

export default function WalletSummaryCard({ budget, totalSpent, remaining, progress, onEditBudget }) {
  return (
    <View style={styles.card}>
      <View style={styles.topLine}>
        <Text style={styles.eyebrow}>AVAILABLE BALANCE</Text>
        <Text style={styles.mark}>N</Text>
      </View>
      <Text style={[styles.balance, remaining < 0 && styles.negative]}>{money(remaining)}</Text>
      <Text style={styles.caption}>Remaining from your travel budget</Text>
      <View style={styles.track}><View style={[styles.fill, { width: `${progress * 100}%` }]} /></View>
      <View style={styles.metrics}>
        <View>
          <Text style={styles.label}>SPENT</Text>
          <Text style={styles.value}>{money(totalSpent)}</Text>
        </View>
        <View style={styles.rightMetric}>
          <Text style={styles.label}>TOTAL BUDGET</Text>
          <Text style={styles.value}>{money(budget)}</Text>
        </View>
      </View>
      <Pressable onPress={onEditBudget} style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
        <Text style={styles.editText}>Edit budget</Text>
        <Text style={styles.editArrow}>↗</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surfaceRaised, borderRadius: RADII.large, borderWidth: 1, borderColor: COLORS.border, padding: 21 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: COLORS.sand, fontSize: 9, fontWeight: '800', letterSpacing: 1.6 },
  mark: { color: COLORS.primary, fontSize: 22, fontWeight: '900' },
  balance: { color: COLORS.ivory, fontSize: 35, fontWeight: '800', marginTop: 14 },
  negative: { color: COLORS.danger },
  caption: { color: COLORS.textSecondary, fontSize: 11, marginTop: 4 },
  track: { height: 7, borderRadius: 8, backgroundColor: COLORS.surfaceSoft, marginTop: 22, overflow: 'hidden' },
  fill: { height: 7, borderRadius: 8, backgroundColor: COLORS.primary },
  metrics: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 17 },
  rightMetric: { alignItems: 'flex-end' },
  label: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.3 },
  value: { color: COLORS.text, fontSize: 13, fontWeight: '700', marginTop: 5 },
  editButton: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginTop: 18, paddingVertical: 7, paddingHorizontal: 11, borderRadius: RADII.pill, backgroundColor: COLORS.surfaceSoft },
  editText: { color: COLORS.champagne, fontSize: 10, fontWeight: '700' },
  editArrow: { color: COLORS.primary, marginLeft: 8, fontSize: 13 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
