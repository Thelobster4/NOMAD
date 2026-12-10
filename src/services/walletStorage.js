import AsyncStorage from '@react-native-async-storage/async-storage';

const WALLET_KEY = '@nomad/wallet-data';
const DEFAULT_WALLET = { budget: 1500, expenses: [] };

export async function getWalletData() {
  try {
    const savedValue = await AsyncStorage.getItem(WALLET_KEY);
    if (!savedValue) return DEFAULT_WALLET;

    const parsedValue = JSON.parse(savedValue);
    return {
      budget: Number(parsedValue.budget) > 0 ? Number(parsedValue.budget) : DEFAULT_WALLET.budget,
      expenses: Array.isArray(parsedValue.expenses) ? parsedValue.expenses : [],
    };
  } catch (error) {
    console.warn('Unable to load wallet data:', error);
    return DEFAULT_WALLET;
  }
}

export async function saveWalletData(walletData) {
  try {
    await AsyncStorage.setItem(WALLET_KEY, JSON.stringify(walletData));
    return true;
  } catch (error) {
    console.warn('Unable to save wallet data:', error);
    return false;
  }
}
