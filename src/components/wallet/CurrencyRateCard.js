import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../../theme/colors';

export default function CurrencyRateCard({ currencies, selectedCurrency, onSelectCurrency, rate, isLoading, error }) {
  return (
    <View style={styles.card}>
      <View style={styles.choices}>
        {currencies.map((currency) => (
          <Pressable
            key={currency}
            onPress={() => onSelectCurrency(currency)}
            style={({ pressed }) => [styles.chip, selectedCurrency === currency && styles.chipActive, pressed && styles.pressed]}
          >
            <Text style={[styles.chipText, selectedCurrency === currency && styles.chipTextActive]}>{currency}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.rateLine}>
        <Text style={styles.rateLabel}>1 EUR equals</Text>
        {isLoading ? <ActivityIndicator size="small" color={COLORS.primary} /> : rate !== null ? (
          <Text style={styles.rateValue}>{Number(rate).toLocaleString('en-GB', { maximumFractionDigits: 4 })} {selectedCurrency}</Text>
        ) : <Text style={styles.unavailable}>Unavailable</Text>}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : <Text style={styles.footnote}>Indicative reference rate · Not a bank or card rate</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.surface, borderRadius: RADII.medium, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  choices: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADII.pill, borderWidth: 1, borderColor: COLORS.border, marginRight: 7, marginBottom: 7, backgroundColor: COLORS.background },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  chipTextActive: { color: COLORS.background },
  rateLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 13, marginTop: 4 },
  rateLabel: { color: COLORS.textSecondary, fontSize: 11 },
  rateValue: { color: COLORS.champagne, fontSize: 17, fontWeight: '800' },
  unavailable: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
  footnote: { color: COLORS.muted, fontSize: 9, marginTop: 8 },
  error: { color: COLORS.danger, fontSize: 10, marginTop: 8, lineHeight: 15 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
