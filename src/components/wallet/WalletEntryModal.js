import React from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { COLORS, RADII } from '../../theme/colors';

const CATEGORIES = ['Food', 'Stay', 'Transport', 'Other'];

export default function WalletEntryModal({
  visible,
  mode,
  onClose,
  expenseTitle,
  onChangeExpenseTitle,
  expenseAmount,
  onChangeExpenseAmount,
  expenseCategory,
  onChangeExpenseCategory,
  budgetInput,
  onChangeBudgetInput,
  onSaveExpense,
  onSaveBudget,
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.card}>
          <ScrollView
            contentContainerStyle={styles.cardContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            showsVerticalScrollIndicator={false}
          >
          <View style={styles.handle} />
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>{mode === 'expense' ? 'TRACK YOUR SPENDING' : 'PLAN WITH CONFIDENCE'}</Text>
              <Text style={styles.title}>{mode === 'expense' ? 'New expense' : 'Update budget'}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>

          {mode === 'expense' ? (
            <>
              <Text style={styles.label}>DESCRIPTION</Text>
              <TextInput
                value={expenseTitle}
                onChangeText={onChangeExpenseTitle}
                placeholder="e.g. Dinner in Kyoto"
                placeholderTextColor={COLORS.muted}
                style={styles.input}
                maxLength={45}
                returnKeyType="next"
              />
              <Text style={styles.label}>AMOUNT (EUR)</Text>
              <TextInput
                value={expenseAmount}
                onChangeText={onChangeExpenseAmount}
                placeholder="0.00"
                placeholderTextColor={COLORS.muted}
                keyboardType="decimal-pad"
                style={styles.input}
              />
              <Text style={styles.label}>CATEGORY</Text>
              <View style={styles.choices}>
                {CATEGORIES.map((category) => (
                  <Pressable
                    key={category}
                    onPress={() => onChangeExpenseCategory(category)}
                    style={({ pressed }) => [styles.categoryChip, expenseCategory === category && styles.categoryChipActive, pressed && styles.pressed]}
                  >
                    <Text style={[styles.categoryText, expenseCategory === category && styles.categoryTextActive]}>{category}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable onPress={onSaveExpense} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}>
                <Text style={styles.saveButtonText}>Save expense</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.label}>TOTAL TRAVEL BUDGET (EUR)</Text>
              <TextInput
                value={budgetInput}
                onChangeText={onChangeBudgetInput}
                placeholder="1500"
                placeholderTextColor={COLORS.muted}
                keyboardType="decimal-pad"
                style={styles.input}
              />
              <Text style={styles.helper}>Your expenses will remain saved. The remaining balance updates automatically.</Text>
              <Pressable onPress={onSaveBudget} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}>
                <Text style={styles.saveButtonText}>Save budget</Text>
              </Pressable>
            </>
          )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: COLORS.overlay },
  backdrop: { ...StyleSheet.absoluteFillObject },
  card: { maxHeight: '90%', backgroundColor: COLORS.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  cardContent: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 32 : 22 },
  handle: { width: 38, height: 4, borderRadius: 4, backgroundColor: COLORS.muted, alignSelf: 'center', marginBottom: 19 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 19 },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: COLORS.text, fontSize: 23, fontWeight: '800', marginTop: 6 },
  closeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: COLORS.champagne, fontSize: 23, lineHeight: 25 },
  label: { color: COLORS.sand, fontSize: 9, fontWeight: '800', letterSpacing: 1.2, marginBottom: 7, marginTop: 9 },
  input: { backgroundColor: COLORS.background, borderColor: COLORS.border, borderWidth: 1, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 12, color: COLORS.text, fontSize: 14, marginBottom: 9 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 1 },
  categoryChip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: RADII.pill, borderWidth: 1, borderColor: COLORS.border, marginRight: 7, marginBottom: 7 },
  categoryChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  categoryTextActive: { color: COLORS.background },
  helper: { color: COLORS.textSecondary, fontSize: 11, lineHeight: 17, marginTop: 2, marginBottom: 8 },
  saveButton: { backgroundColor: COLORS.primary, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, marginTop: 15 },
  saveButtonText: { color: COLORS.background, fontSize: 12, fontWeight: '900' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.99 }] },
});
