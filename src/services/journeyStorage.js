import AsyncStorage from '@react-native-async-storage/async-storage';

const JOURNEYS_KEY = '@nomad/journeys';

export async function getJourneys() {
  try {
    const value = await AsyncStorage.getItem(JOURNEYS_KEY);
    if (!value) return [];
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Unable to load journeys:', error);
    return [];
  }
}

export async function saveJourneys(journeys) {
  try {
    await AsyncStorage.setItem(JOURNEYS_KEY, JSON.stringify(journeys));
    return true;
  } catch (error) {
    console.warn('Unable to save journeys:', error);
    return false;
  }
}
