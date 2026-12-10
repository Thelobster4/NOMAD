import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = '@nomad/favorite-country-codes';
const LEGACY_FAVORITES_KEY = '@afrinomad/favorite-country-codes';

export async function getFavoriteCountryCodes() {
  try {
    const rawValue = await AsyncStorage.getItem(FAVORITES_KEY);
    if (rawValue) {
      const parsed = JSON.parse(rawValue);
      return Array.isArray(parsed) ? parsed : [];
    }

    // Keep existing AfriNomad favorites when upgrading an existing install.
    const legacyValue = await AsyncStorage.getItem(LEGACY_FAVORITES_KEY);
    if (!legacyValue) return [];
    const legacyCodes = JSON.parse(legacyValue);
    if (!Array.isArray(legacyCodes)) return [];
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(legacyCodes));
    return legacyCodes;
  } catch (error) {
    console.warn('Unable to read favorites from local storage:', error);
    return [];
  }
}

export async function saveFavoriteCountryCodes(codes) {
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(codes));
    return true;
  } catch (error) {
    console.warn('Unable to save favorites to local storage:', error);
    return false;
  }
}
