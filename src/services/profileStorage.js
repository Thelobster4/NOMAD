import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_KEY = '@nomad/traveler-profile';

export const DEFAULT_PROFILE = {
  displayName: 'Nomad traveler',
  homeBase: '',
  travelStyles: [],
};

export async function getProfile() {
  try {
    const savedValue = await AsyncStorage.getItem(PROFILE_KEY);
    if (!savedValue) return DEFAULT_PROFILE;

    const parsedValue = JSON.parse(savedValue);
    return {
      displayName: typeof parsedValue.displayName === 'string' && parsedValue.displayName.trim()
        ? parsedValue.displayName.trim()
        : DEFAULT_PROFILE.displayName,
      homeBase: typeof parsedValue.homeBase === 'string' ? parsedValue.homeBase : '',
      travelStyles: Array.isArray(parsedValue.travelStyles)
        ? parsedValue.travelStyles.filter((style) => typeof style === 'string')
        : [],
    };
  } catch (error) {
    console.warn('Unable to load traveler profile:', error);
    return DEFAULT_PROFILE;
  }
}

export async function saveProfile(profile) {
  try {
    const safeProfile = {
      displayName: String(profile.displayName || DEFAULT_PROFILE.displayName).trim(),
      homeBase: String(profile.homeBase || '').trim(),
      travelStyles: Array.isArray(profile.travelStyles) ? profile.travelStyles : [],
    };
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(safeProfile));
    return true;
  } catch (error) {
    console.warn('Unable to save traveler profile:', error);
    return false;
  }
}
