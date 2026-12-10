import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../../theme/colors';

const CATEGORY_ICONS = { Food: '◒', Stay: '⌂', Transport: '↗', Other: '•' };

export default function ExpenseItem({ expense, onDelete }) {
  const amount = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(Number(expense.amount) || 0);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Remove ${expense.title}, ${amount}`}
      onPress={() => onDelete(expense)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.iconBox}><Text style={styles.icon}>{CATEGORY_ICONS[expense.category] || '•'}</Text></View>
      <View style={styles.details}>
        <Text style={styles.title} numberOfLines={1}>{expense.title}</Text>
        <Text style={styles.meta}>{expense.category} · {new Date(expense.date).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.amount}>−{amount}</Text>
      <Text style={styles.remove}>×</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.medium, padding: 12, marginBottom: 9 },
  iconBox: { width: 39, height: 39, borderRadius: 13, backgroundColor: COLORS.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  icon: { color: COLORS.primary, fontSize: 19, fontWeight: '800' },
  details: { flex: 1, marginLeft: 11, marginRight: 8 },
  title: { color: COLORS.text, fontSize: 12, fontWeight: '700' },
  meta: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  amount: { color: COLORS.champagne, fontSize: 11, fontWeight: '800' },
  remove: { color: COLORS.muted, fontSize: 17, marginLeft: 9 },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
