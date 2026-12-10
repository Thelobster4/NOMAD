import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WalletSummaryCard from '../components/wallet/WalletSummaryCard';
import CurrencyRateCard from '../components/wallet/CurrencyRateCard';
import ExpenseItem from '../components/wallet/ExpenseItem';
import WalletEntryModal from '../components/wallet/WalletEntryModal';
import { fetchCurrencyRate } from '../services/currencyApi';
import { getWalletData, saveWalletData } from '../services/walletStorage';
import { COLORS } from '../theme/colors';

const CURRENCIES = ['USD', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD'];

export default function WalletScreen() {
  const [budget, setBudget] = useState(1500);
  const [expenses, setExpenses] = useState([]);
  const [isLoadingWallet, setIsLoadingWallet] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState(null);
  const [isLoadingRate, setIsLoadingRate] = useState(false);
  const [rateError, setRateError] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState('expense');
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Food');
  const [budgetInput, setBudgetInput] = useState('1500');

  // Load the saved budget and expenses once when the Wallet screen opens.
  useEffect(() => {
    let isActive = true;

    async function loadWallet() {
      const savedWallet = await getWalletData();
      if (isActive) {
        setBudget(savedWallet.budget);
        setBudgetInput(String(savedWallet.budget));
        setExpenses(savedWallet.expenses);
        setIsLoadingWallet(false);
      }
    }

    loadWallet();
    return () => { isActive = false; };
  }, []);

  // Refresh the reference exchange rate whenever the selected currency changes.
  useEffect(() => {
    let isActive = true;

    async function loadRate() {
      setIsLoadingRate(true);
      setRateError('');
      try {
        const result = await fetchCurrencyRate('EUR', selectedCurrency);
        if (isActive) setExchangeRate(result.rate);
      } catch (error) {
        if (isActive) {
          setExchangeRate(null);
          setRateError('Rate unavailable. Check your connection and try again.');
        }
      } finally {
        if (isActive) setIsLoadingRate(false);
      }
    }

    loadRate();
    return () => { isActive = false; };
  }, [selectedCurrency]);

  const totalSpent = expenses.reduce((total, expense) => total + Number(expense.amount || 0), 0);
  const remaining = budget - totalSpent;
  const progress = budget > 0 ? Math.min(totalSpent / budget, 1) : 0;

  async function persistWallet(nextBudget, nextExpenses) {
    const saved = await saveWalletData({ budget: nextBudget, expenses: nextExpenses });
    if (!saved) Alert.alert('Save issue', 'Your changes could not be saved on this device.');
  }

  function openExpenseModal() {
    setModalMode('expense');
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseCategory('Food');
    setIsModalVisible(true);
  }

  function openBudgetModal() {
    setModalMode('budget');
    setBudgetInput(String(budget));
    setIsModalVisible(true);
  }

  async function handleSaveExpense() {
    const amount = Number(expenseAmount.replace(',', '.'));
    if (!expenseTitle.trim() || !Number.isFinite(amount) || amount <= 0) {
      Alert.alert('Missing information', 'Enter a description and an amount greater than zero.');
      return;
    }

    const nextExpenses = [
      { id: `${Date.now()}`, title: expenseTitle.trim(), amount, category: expenseCategory, date: new Date().toISOString() },
      ...expenses,
    ];
    setExpenses(nextExpenses);
    await persistWallet(budget, nextExpenses);
    setIsModalVisible(false);
  }

  async function handleSaveBudget() {
    const nextBudget = Number(budgetInput.replace(',', '.'));
    if (!Number.isFinite(nextBudget) || nextBudget <= 0) {
      Alert.alert('Invalid budget', 'Enter a budget greater than zero.');
      return;
    }
    setBudget(nextBudget);
    await persistWallet(nextBudget, expenses);
    setIsModalVisible(false);
  }

  function handleDeleteExpense(expense) {
    Alert.alert('Delete expense?', `Remove “${expense.title}” from your wallet?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const nextExpenses = expenses.filter((item) => item.id !== expense.id);
          setExpenses(nextExpenses);
          await persistWallet(budget, nextExpenses);
        },
      },
    ]);
  }

  const listHeader = (
    <>
      <View style={styles.topLine}>
        <View>
          <Text style={styles.eyebrow}>YOUR MONEY, YOUR JOURNEY</Text>
          <Text style={styles.title}>Wallet</Text>
          <Text style={styles.subtitle}>A clear view of your travel budget.</Text>
        </View>
        <View style={styles.currencyBadge}><Text style={styles.currencyBadgeText}>EUR</Text></View>
      </View>

      <WalletSummaryCard
        budget={budget}
        totalSpent={totalSpent}
        remaining={remaining}
        progress={progress}
        onEditBudget={openBudgetModal}
      />

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Currency snapshot</Text>
          <Text style={styles.sectionSubtitle}>Reference rates from EUR</Text>
        </View>
        <Text style={styles.liveLabel}>LIVE RATE</Text>
      </View>
      <CurrencyRateCard
        currencies={CURRENCIES}
        selectedCurrency={selectedCurrency}
        onSelectCurrency={setSelectedCurrency}
        rate={exchangeRate}
        isLoading={isLoadingRate}
        error={rateError}
      />

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Recent expenses</Text>
          <Text style={styles.sectionSubtitle}>{expenses.length} {expenses.length === 1 ? 'transaction' : 'transactions'}</Text>
        </View>
        <Pressable onPress={openExpenseModal} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
          <Text style={styles.addButtonText}>+ Add</Text>
        </Pressable>
      </View>
    </>
  );

  if (isLoadingWallet) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={styles.loadingText}>Opening your wallet…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ExpenseItem expense={item} onDelete={handleDeleteExpense} />}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={(
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>＋</Text>
            <Text style={styles.emptyTitle}>Your journey starts here</Text>
            <Text style={styles.emptyText}>Add your first expense to see how your travel budget evolves.</Text>
            <Pressable onPress={openExpenseModal} style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}>
              <Text style={styles.emptyButtonText}>Add first expense</Text>
            </Pressable>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      <WalletEntryModal
        visible={isModalVisible}
        mode={modalMode}
        onClose={() => setIsModalVisible(false)}
        expenseTitle={expenseTitle}
        onChangeExpenseTitle={setExpenseTitle}
        expenseAmount={expenseAmount}
        onChangeExpenseAmount={setExpenseAmount}
        expenseCategory={expenseCategory}
        onChangeExpenseCategory={setExpenseCategory}
        budgetInput={budgetInput}
        onChangeBudgetInput={setBudgetInput}
        onSaveExpense={handleSaveExpense}
        onSaveBudget={handleSaveBudget}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  loadingScreen: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: COLORS.textSecondary, marginTop: 12, fontSize: 13 },
  listContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 30 },
  topLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: COLORS.text, fontSize: 32, fontWeight: '800', marginTop: 7 },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 5 },
  currencyBadge: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 8, backgroundColor: COLORS.surface },
  currencyBadgeText: { color: COLORS.sand, fontWeight: '800', fontSize: 10, letterSpacing: 1 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 27, marginBottom: 12 },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  sectionSubtitle: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  liveLabel: { color: COLORS.primary, fontSize: 8, fontWeight: '900', letterSpacing: 1.3 },
  addButton: { backgroundColor: COLORS.primary, borderRadius: 999, paddingHorizontal: 15, paddingVertical: 9 },
  addButtonText: { color: COLORS.background, fontSize: 11, fontWeight: '900' },
  emptyState: { alignItems: 'center', paddingHorizontal: 24, paddingVertical: 28, borderRadius: 16, borderWidth: 1, borderStyle: 'dashed', borderColor: COLORS.border, marginTop: 2 },
  emptyIcon: { color: COLORS.primary, fontSize: 28, fontWeight: '300' },
  emptyTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800', marginTop: 8 },
  emptyText: { color: COLORS.textSecondary, fontSize: 11, lineHeight: 17, textAlign: 'center', marginTop: 6 },
  emptyButton: { backgroundColor: COLORS.surfaceSoft, borderRadius: 999, paddingHorizontal: 15, paddingVertical: 10, marginTop: 15 },
  emptyButtonText: { color: COLORS.champagne, fontSize: 10, fontWeight: '800' },
  pressed: { opacity: 0.72, transform: [{ scale: 0.98 }] },
});
