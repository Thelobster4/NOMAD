import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CountryCard from '../components/CountryCard';
import CountryDetailsModal from '../components/CountryDetailsModal';
import RegionFilter from '../components/RegionFilter';
import { fetchCountries } from '../services/countriesApi';
import { getFavoriteCountryCodes, saveFavoriteCountryCodes } from '../services/storage';
import { COLORS, RADII } from '../theme/colors';

export default function ExploreScreen() {
  const [countries, setCountries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [apiCount, setApiCount] = useState(0);
  const [apiSource, setApiSource] = useState('offline');
  const [infoMessage, setInfoMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [favoriteCodes, setFavoriteCodes] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    async function loadCountries() {
      setIsLoading(true);
      const result = await fetchCountries(controller.signal);
      if (!isActive) return;
      setCountries(result.countries);
      setErrorMessage(result.errorMessage);
      setApiCount(result.apiCount);
      setApiSource(result.source);
      setInfoMessage(result.infoMessage || null);
      setIsLoading(false);
    }

    loadCountries();
    return () => {
      isActive = false;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    let isActive = true;
    getFavoriteCountryCodes().then((codes) => {
      if (isActive) setFavoriteCodes(codes);
    });
    return () => {
      isActive = false;
    };
  }, []);

  async function refreshCountries() {
    setIsRefreshing(true);
    const result = await fetchCountries();
    setCountries(result.countries);
    setErrorMessage(result.errorMessage);
    setApiCount(result.apiCount);
    setApiSource(result.source);
    setInfoMessage(result.infoMessage || null);
    setIsRefreshing(false);
  }

  const filteredCountries = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
    return countries.filter((country) => {
      const matchesRegion = selectedRegion === 'All' || country.region === selectedRegion;
      const matchesSearch = !normalizedQuery
        || country.name.toLocaleLowerCase().includes(normalizedQuery)
        || (country.capital || '').toLocaleLowerCase().includes(normalizedQuery)
        || country.currencyCode.toLocaleLowerCase().includes(normalizedQuery);
      return matchesRegion && matchesSearch;
    });
  }, [countries, searchQuery, selectedRegion]);

  const openCountry = useCallback((country) => {
    setSelectedCountry(country);
  }, []);

  const toggleFavorite = useCallback(async (cca2) => {
    const nextCodes = favoriteCodes.includes(cca2)
      ? favoriteCodes.filter((code) => code !== cca2)
      : [...favoriteCodes, cca2];
    setFavoriteCodes(nextCodes);
    const saved = await saveFavoriteCountryCodes(nextCodes);
    if (!saved) setErrorMessage('Could not save favorites on this device.');
  }, [favoriteCodes]);

  const renderCountryItem = useCallback(({ item }) => (
    <CountryCard
      country={item}
      isFavorite={favoriteCodes.includes(item.cca2)}
      onPress={openCountry}
      onFavoritePress={toggleFavorite}
    />
  ), [favoriteCodes, openCountry, toggleFavorite]);

  const listHeader = (
    <View>
      <View style={styles.topBar}>
        <View style={styles.brandLockup}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>N</Text></View>
          <Text style={styles.brandName}>NOMAD</Text>
        </View>
        <View style={styles.statusPill}><View style={styles.statusDot} /><Text style={styles.statusText}>DISCOVER</Text></View>
      </View>

      <View style={styles.introBlock}>
        <Text style={styles.eyebrow}>YOUR NEXT STORY STARTS HERE</Text>
        <Text style={styles.pageTitle}>Explore the world</Text>
        <Text style={styles.pageSubtitle}>Explore 249 countries and territories. Find the places that stay with you.</Text>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.heroGlow} />
        <View style={styles.heroContent}>
          <Text style={styles.heroEyebrow}>GO BEYOND THE ORDINARY</Text>
          <Text style={styles.heroTitle}>Find a place{ '\n' }that moves you.</Text>
          <Text style={styles.heroCaption}>Start anywhere. Let the journey unfold.</Text>
        </View>
        <View style={styles.heroStamp}>
          <Text style={styles.heroStampTop}>WORLD</Text>
          <Text style={styles.heroStampSymbol}>✳</Text>
          <Text style={styles.heroStampBottom}>EXPLORE</Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Discover destinations</Text>
        <Text style={styles.sectionCount}>{countries.length || 249} DESTINATIONS</Text>
      </View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search a country, capital or currency"
          placeholderTextColor={COLORS.muted}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search countries, capitals or currencies"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Clear search">
            <Text style={styles.clearSearch}>×</Text>
          </Pressable>
        )}
      </View>

      <RegionFilter selectedRegion={selectedRegion} onSelect={setSelectedRegion} />

      {errorMessage ? (
        <View style={styles.offlineNotice}>
          <Text style={styles.offlineNoticeIcon}>↗</Text>
          <Text style={styles.offlineNoticeText}>{errorMessage}</Text>
        </View>
      ) : (
        <Text style={styles.sourceNote}>
          {apiSource === 'api' && apiCount > 0
            ? `LIVE DATA · ${apiCount} records refreshed by REST Countries`
            : 'GLOBAL REFERENCE DATA · OFFLINE CATALOG READY'}
        </Text>
      )}
      {infoMessage && !errorMessage ? <Text style={styles.infoNote}>{infoMessage}</Text> : null}

      <View style={styles.resultsHeading}>
        <Text style={styles.resultsTitle}>{selectedRegion === 'All' ? 'Around the world' : selectedRegion}</Text>
        <Text style={styles.resultsCount}>{filteredCountries.length} results</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList
        data={filteredCountries}
        keyExtractor={(item) => item.cca2}
        numColumns={2}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        ListHeaderComponent={listHeader}
        renderItem={renderCountryItem}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refreshCountries} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.stateContainer}>
              <ActivityIndicator size="large" color={COLORS.primary} />
              <Text style={styles.stateTitle}>Finding your next destination…</Text>
              <Text style={styles.stateText}>Loading country information.</Text>
            </View>
          ) : (
            <View style={styles.stateContainer}>
              <Text style={styles.emptyIcon}>⌕</Text>
              <Text style={styles.stateTitle}>No countries found</Text>
              <Text style={styles.stateText}>Try another search or choose a different region.</Text>
              <Pressable onPress={() => { setSearchQuery(''); setSelectedRegion('All'); }} style={styles.resetButton}>
                <Text style={styles.resetButtonText}>Reset filters</Text>
              </Pressable>
            </View>
          )
        }
        ListFooterComponent={<View style={styles.footerSpace} />}
      />

      {isLoading && countries.length === 0 && (
        <View pointerEvents="none" style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      <CountryDetailsModal
        country={selectedCountry}
        visible={Boolean(selectedCountry)}
        onClose={() => setSelectedCountry(null)}
        isFavorite={selectedCountry ? favoriteCodes.includes(selectedCountry.cca2) : false}
        onFavoritePress={toggleFavorite}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  listContent: { paddingHorizontal: 20, paddingTop: 8 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 27 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 29, height: 29, borderRadius: 10, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: COLORS.background, fontSize: 16, fontWeight: '900' },
  brandName: { color: COLORS.text, fontSize: 12, fontWeight: '900', letterSpacing: 2.2 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: RADII.pill, paddingHorizontal: 11, paddingVertical: 7, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.primary },
  statusText: { color: COLORS.textSecondary, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  introBlock: { marginBottom: 19 },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '800', letterSpacing: 2.1, marginBottom: 8 },
  pageTitle: { color: COLORS.text, fontSize: 33, lineHeight: 39, fontWeight: '800', letterSpacing: -0.8 },
  pageSubtitle: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19, marginTop: 7, maxWidth: 310 },
  heroCard: { backgroundColor: '#30271F', borderRadius: RADII.large, minHeight: 172, overflow: 'hidden', padding: 20, marginBottom: 25, flexDirection: 'row', alignItems: 'center' },
  heroGlow: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: '#5A4530', right: -52, top: -40, opacity: 0.7 },
  heroContent: { flex: 1, zIndex: 1 },
  heroEyebrow: { color: '#D8C5A8', fontSize: 8, fontWeight: '800', letterSpacing: 1.7 },
  heroTitle: { color: '#F3EDE3', fontSize: 24, fontWeight: '800', lineHeight: 28, marginTop: 9, letterSpacing: -0.5 },
  heroCaption: { color: '#C8B99F', fontSize: 10, lineHeight: 15, marginTop: 8, maxWidth: 190 },
  heroStamp: { width: 94, height: 94, borderRadius: 47, borderWidth: 1, borderColor: 'rgba(229,216,195,0.52)', alignItems: 'center', justifyContent: 'center', marginLeft: 8, transform: [{ rotate: '9deg' }] },
  heroStampTop: { color: '#E0CFB5', fontSize: 7, fontWeight: '800', letterSpacing: 1.5 },
  heroStampSymbol: { color: '#D0A36B', fontSize: 30, lineHeight: 38 },
  heroStampBottom: { color: '#E0CFB5', fontSize: 7, fontWeight: '800', letterSpacing: 1.5 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { color: COLORS.text, fontSize: 17, fontWeight: '800' },
  sectionCount: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  searchBox: { minHeight: 49, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, borderRadius: RADII.medium, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, marginBottom: 13 },
  searchIcon: { color: COLORS.primary, fontSize: 25, marginRight: 9, marginTop: -4 },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 12, paddingVertical: 12 },
  clearSearch: { color: COLORS.textSecondary, fontSize: 22, paddingLeft: 8 },
  offlineNotice: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#392F25', borderRadius: 12, padding: 11, marginTop: 13 },
  offlineNoticeIcon: { color: COLORS.accent, fontWeight: '800', marginRight: 8 },
  offlineNoticeText: { color: '#E5D8C3', fontSize: 10, flex: 1, lineHeight: 15 },
  sourceNote: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.1, marginTop: 14 },
  infoNote: { color: COLORS.muted, fontSize: 10, lineHeight: 15, marginTop: 7 },
  resultsHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 17, marginBottom: 12 },
  resultsTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800' },
  resultsCount: { color: COLORS.muted, fontSize: 10 },
  columnWrapper: { gap: 12 },
  stateContainer: { alignItems: 'center', paddingVertical: 42, paddingHorizontal: 24 },
  stateTitle: { color: COLORS.text, fontWeight: '800', fontSize: 15, marginTop: 12, textAlign: 'center' },
  stateText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 6 },
  emptyIcon: { color: COLORS.primary, fontSize: 36 },
  resetButton: { backgroundColor: COLORS.surfaceSoft, borderRadius: RADII.pill, paddingHorizontal: 18, paddingVertical: 10, marginTop: 16 },
  resetButtonText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  footerSpace: { height: 28 },
  loadingOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(23,21,19,0.30)' },
});
