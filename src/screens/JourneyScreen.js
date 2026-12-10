import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { COUNTRIES } from '../data/countries';
import { getFavoriteCountryCodes } from '../services/storage';
import { getJourneys, saveJourneys } from '../services/journeyStorage';
import { COLORS, RADII } from '../theme/colors';

const EMPTY_FORM = { destination: '', countryCode: '', flag: '', startDate: '', endDate: '', budget: '' };

function formatDate(value) {
  const parts = (value || '').split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : value;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function duration(start, end) {
  const days = Math.round((new Date(`${end}T12:00:00`) - new Date(`${start}T12:00:00`)) / 86400000);
  return days >= 0 ? `${days + 1} days` : '';
}

function TripCard({ trip, onPress, onDelete }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.tripCard, pressed && styles.pressed]}>
      <View style={styles.tripTop}>
        <View style={styles.flagBox}><Text style={styles.flag}>{trip.flag || '✦'}</Text></View>
        <Pressable onPress={onDelete} hitSlop={10} style={styles.deleteButton} accessibilityLabel={`Delete ${trip.destination}`}>
          <Text style={styles.deleteText}>×</Text>
        </Pressable>
      </View>
      <Text style={styles.tripName}>{trip.destination}</Text>
      <Text style={styles.tripDates}>{formatDate(trip.startDate)} — {formatDate(trip.endDate)}</Text>
      <View style={styles.tripFooter}>
        <Text style={styles.tripDuration}>{duration(trip.startDate, trip.endDate)}</Text>
        <Text style={styles.tripBudget}>{Number(trip.budget).toLocaleString('fr-FR')} €</Text>
      </View>
    </Pressable>
  );
}

export default function JourneyScreen() {
  const [journeys, setJourneys] = useState([]);
  const [favoriteCodes, setFavoriteCodes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formVisible, setFormVisible] = useState(false);
  const [selectedJourney, setSelectedJourney] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const isFocused = useIsFocused();

  // Load saved trips once when the screen mounts.
  useEffect(() => {
    let active = true;
    getJourneys().then((items) => {
      if (active) {
        setJourneys(items);
        setIsLoading(false);
      }
    });
    return () => { active = false; };
  }, []);

  // Reuse the destinations already saved in Discover.
  useEffect(() => {
    let active = true;
    if (isFocused) {
      getFavoriteCountryCodes().then((codes) => {
        if (active) setFavoriteCodes(codes);
      });
    }
    return () => { active = false; };
  }, [isFocused]);

  const favoriteDestinations = useMemo(
    () => COUNTRIES.filter((country) => favoriteCodes.includes(country.cca2)),
    [favoriteCodes]
  );

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function chooseFavorite(country) {
    setForm((current) => ({
      ...current, destination: country.name, countryCode: country.cca2, flag: country.flag,
    }));
  }

  async function createJourney() {
    const destination = form.destination.trim();
    const budget = Number(form.budget);
    if (!destination) {
      Alert.alert('Destination required', 'Enter a destination or choose a saved destination.');
      return;
    }
    if (!validDate(form.startDate) || !validDate(form.endDate)) {
      Alert.alert('Check your dates', 'Use YYYY-MM-DD, for example 2027-04-10.');
      return;
    }
    if (form.endDate < form.startDate) {
      Alert.alert('Check your dates', 'The return date must be on or after the departure date.');
      return;
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      Alert.alert('Budget required', 'Enter a budget greater than zero.');
      return;
    }

    const match = COUNTRIES.find((country) => country.cca2 === form.countryCode
      || country.name.toLowerCase() === destination.toLowerCase());
    const trip = {
      id: `${Date.now()}`, destination, countryCode: match?.cca2 || form.countryCode,
      flag: match?.flag || form.flag || '✦', startDate: form.startDate,
      endDate: form.endDate, budget, createdAt: new Date().toISOString(),
    };
    const next = [trip, ...journeys];
    const saved = await saveJourneys(next);
    if (!saved) {
      Alert.alert('Unable to save', 'Your journey could not be saved. Please try again.');
      return;
    }
    setJourneys(next);
    setForm(EMPTY_FORM);
    setFormVisible(false);
  }

  function removeJourney(trip) {
    Alert.alert('Delete journey?', `Remove your trip to ${trip.destination}?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        const next = journeys.filter((item) => item.id !== trip.id);
        const saved = await saveJourneys(next);
        if (saved) setJourneys(next);
        else Alert.alert('Unable to delete', 'Please try again.');
      } },
    ]);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <FlatList
        data={journeys}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TripCard trip={item} onPress={() => setSelectedJourney(item)} onDelete={() => removeJourney(item)} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View>
            <View style={styles.topBar}>
              <View>
                <Text style={styles.eyebrow}>MAKE EVERY MOMENT COUNT</Text>
                <Text style={styles.pageTitle}>My Journey</Text>
              </View>
              <View style={styles.brandPill}><Text style={styles.brandText}>NOMAD</Text></View>
            </View>
            <Text style={styles.subtitle}>Your plans, your pace, your next story.</Text>
            <View style={styles.heroCard}>
              <View style={styles.heroGlow} />
              <Text style={styles.heroEyebrow}>THE WORLD IS YOURS</Text>
              <Text style={styles.heroTitle}>Where will you go next?</Text>
              <Text style={styles.heroDescription}>Bring your destinations, dates and travel budget together.</Text>
              <Pressable onPress={() => setFormVisible(true)} style={({ pressed }) => [styles.heroButton, pressed && styles.pressed]}>
                <Text style={styles.heroButtonText}>＋  Plan a journey</Text>
              </Pressable>
            </View>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Upcoming journeys</Text>
              <Text style={styles.sectionCount}>{journeys.length} TRIPS</Text>
            </View>
            {favoriteDestinations.length > 0 ? (
              <View style={styles.savedBox}>
                <Text style={styles.savedTitle}>SAVED DESTINATIONS</Text>
                <Text style={styles.savedDescription}>Your Discover favourites are ready to become a trip.</Text>
                <View style={styles.chips}>
                  {favoriteDestinations.slice(0, 6).map((country) => (
                    <Pressable key={country.cca2} onPress={() => { chooseFavorite(country); setFormVisible(true); }}
                      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
                      <Text style={styles.chipText}>{country.flag} {country.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        )}
        ListEmptyComponent={isLoading ? (
          <View style={styles.emptyState}><ActivityIndicator color={COLORS.primary} size="large"/><Text style={styles.emptyTitle}>Loading your journeys…</Text></View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptySymbol}>✦</Text>
            <Text style={styles.emptyTitle}>No journeys planned yet</Text>
            <Text style={styles.emptyDescription}>Start with a destination you love. Your trips will appear here.</Text>
            <Pressable onPress={() => setFormVisible(true)} style={styles.outlineButton}><Text style={styles.outlineButtonText}>Create your first trip</Text></Pressable>
          </View>
        )}
        ListFooterComponent={<View style={{ height: 24 }} />}
      />

      <Modal
        visible={formVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFormVisible(false)}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          style={styles.keyboardAvoiding}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
        >
          <View style={styles.overlay}>
            <ScrollView
              style={styles.formScroll}
              contentContainerStyle={styles.formScrollContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formSheet}>
                <View style={styles.handle} />
            <View style={styles.modalHeader}>
              <View><Text style={styles.modalEyebrow}>A NEW ADVENTURE</Text><Text style={styles.modalTitle}>Plan a journey</Text></View>
              <Pressable onPress={() => setFormVisible(false)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable>
            </View>
            <Text style={styles.fieldLabel}>DESTINATION</Text>
            <TextInput value={form.destination} onChangeText={(value) => updateField('destination', value)}
              placeholder="e.g. Kyoto, Japan" placeholderTextColor={COLORS.muted} style={styles.input} autoCapitalize="words" returnKeyType="next" blurOnSubmit={false} />
            {favoriteDestinations.length > 0 ? (
              <View>
                <Text style={styles.fieldHint}>OR CHOOSE A SAVED DESTINATION</Text>
                <View style={styles.chips}>
                  {favoriteDestinations.slice(0, 6).map((country) => (
                    <Pressable key={country.cca2} onPress={() => chooseFavorite(country)} style={styles.chip}>
                      <Text style={styles.chipText}>{country.flag} {country.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : <Text style={styles.fieldHint}>Save destinations in Discover to see them here.</Text>}
            <View style={styles.fieldRow}>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>DEPARTURE · YYYY-MM-DD</Text>
                <TextInput value={form.startDate} onChangeText={(value) => updateField('startDate', value)} placeholder="2027-04-10"
                  placeholderTextColor={COLORS.muted} style={styles.input} keyboardType="numbers-and-punctuation" maxLength={10}/>
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.fieldLabel}>RETURN · YYYY-MM-DD</Text>
                <TextInput value={form.endDate} onChangeText={(value) => updateField('endDate', value)} placeholder="2027-04-17"
                  placeholderTextColor={COLORS.muted} style={styles.input} keyboardType="numbers-and-punctuation" maxLength={10}/>
              </View>
            </View>
            <Text style={styles.fieldLabel}>TRIP BUDGET · EUR</Text>
            <TextInput value={form.budget} onChangeText={(value) => updateField('budget', value.replace(',', '.'))}
              placeholder="1200" placeholderTextColor={COLORS.muted} style={styles.input} keyboardType="decimal-pad" returnKeyType="done" />
            <Pressable onPress={createJourney} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>Create journey</Text>
            </Pressable>
                <Text style={styles.formNote}>Your journey is saved on this device. No account needed.</Text>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={Boolean(selectedJourney)} transparent animationType="fade" onRequestClose={() => setSelectedJourney(null)}>
        <View style={[styles.overlay, styles.centerOverlay]}>
          <View style={styles.detailsCard}>
            {selectedJourney ? (
              <>
                <View style={styles.detailsTop}>
                  <Text style={styles.detailsFlag}>{selectedJourney.flag || '✦'}</Text>
                  <Pressable onPress={() => setSelectedJourney(null)} style={styles.closeButton}><Text style={styles.closeText}>×</Text></Pressable>
                </View>
                <Text style={styles.modalEyebrow}>YOUR NEXT STORY</Text>
                <Text style={styles.detailsTitle}>{selectedJourney.destination}</Text>
                <Text style={styles.detailsDates}>{formatDate(selectedJourney.startDate)} — {formatDate(selectedJourney.endDate)}</Text>
                <View style={styles.detailsStats}>
                  <View style={styles.statBox}><Text style={styles.statLabel}>DURATION</Text><Text style={styles.statValue}>{duration(selectedJourney.startDate, selectedJourney.endDate)}</Text></View>
                  <View style={styles.statBox}><Text style={styles.statLabel}>PLANNED BUDGET</Text><Text style={styles.statValue}>{Number(selectedJourney.budget).toLocaleString('fr-FR')} €</Text></View>
                </View>
                <Text style={styles.detailsNote}>Keep your plans together and manage your travel budget in NOMAD Wallet.</Text>
                <Pressable onPress={() => setSelectedJourney(null)} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Done</Text></Pressable>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  listContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 28, flexGrow: 1 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1.8 },
  pageTitle: { color: COLORS.text, fontSize: 31, fontWeight: '800', marginTop: 7 },
  brandPill: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.pill, paddingHorizontal: 13, paddingVertical: 8, backgroundColor: COLORS.surface },
  brandText: { color: COLORS.sand, fontSize: 9, fontWeight: '900', letterSpacing: 1.7 },
  subtitle: { color: COLORS.textSecondary, fontSize: 13, marginTop: 8, marginBottom: 19 },
  heroCard: { backgroundColor: '#30271F', borderRadius: RADII.large, padding: 21, overflow: 'hidden', marginBottom: 27 },
  heroGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: '#5A4530', right: -70, top: -85, opacity: 0.65 },
  heroEyebrow: { color: '#D8C5A8', fontSize: 9, fontWeight: '800', letterSpacing: 1.7 },
  heroTitle: { color: COLORS.ivory, fontSize: 25, fontWeight: '800', lineHeight: 31, marginTop: 11, maxWidth: 260 },
  heroDescription: { color: COLORS.sand, fontSize: 12, lineHeight: 18, marginTop: 8, maxWidth: 280 },
  heroButton: { alignSelf: 'flex-start', backgroundColor: COLORS.primary, borderRadius: RADII.pill, paddingHorizontal: 17, paddingVertical: 11, marginTop: 17 },
  heroButtonText: { color: COLORS.background, fontSize: 12, fontWeight: '800' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
  sectionTitle: { color: COLORS.text, fontSize: 18, fontWeight: '800' },
  sectionCount: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.3 },
  tripCard: { backgroundColor: COLORS.surface, borderRadius: RADII.large, borderWidth: 1, borderColor: COLORS.border, padding: 17, marginBottom: 13 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  tripTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  flagBox: { width: 45, height: 45, borderRadius: 15, backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  flag: { fontSize: 23 },
  deleteButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  deleteText: { color: COLORS.danger, fontSize: 23, lineHeight: 26 },
  tripName: { color: COLORS.text, fontSize: 19, fontWeight: '800', marginTop: 12 },
  tripDates: { color: COLORS.textSecondary, fontSize: 11, marginTop: 5 },
  tripFooter: { borderTopWidth: 1, borderTopColor: COLORS.border, marginTop: 15, paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between' },
  tripDuration: { color: COLORS.sand, fontSize: 11, fontWeight: '700' },
  tripBudget: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  savedBox: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.large, padding: 15, marginBottom: 22 },
  savedTitle: { color: COLORS.sand, fontSize: 9, fontWeight: '900', letterSpacing: 1.4 },
  savedDescription: { color: COLORS.textSecondary, fontSize: 11, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 10 },
  chip: { backgroundColor: COLORS.surfaceRaised, borderRadius: RADII.pill, paddingHorizontal: 9, paddingVertical: 7 },
  chipText: { color: COLORS.text, fontSize: 9, fontWeight: '700' },
  emptyState: { flex: 1, minHeight: 190, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 26 },
  emptySymbol: { color: COLORS.primary, fontSize: 34 },
  emptyTitle: { color: COLORS.text, fontSize: 16, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  emptyDescription: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 7, maxWidth: 260 },
  outlineButton: { borderWidth: 1, borderColor: COLORS.primary, borderRadius: RADII.pill, paddingHorizontal: 15, paddingVertical: 10, marginTop: 15 },
  outlineButtonText: { color: COLORS.primary, fontSize: 11, fontWeight: '800' },
  keyboardAvoiding: { flex: 1 },
  overlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  formScroll: { flexGrow: 0, maxHeight: '100%' },
  formScrollContent: { flexGrow: 1, justifyContent: 'flex-end', paddingTop: 24, paddingBottom: 12 },
  centerOverlay: { justifyContent: 'center' },
  formSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 27, borderTopRightRadius: 27, paddingHorizontal: 21, paddingTop: 12, paddingBottom: 28, borderWidth: 1, borderColor: COLORS.border, width: '100%' },
  handle: { width: 39, height: 4, borderRadius: 2, backgroundColor: COLORS.muted, alignSelf: 'center', marginBottom: 19 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
  modalEyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
  modalTitle: { color: COLORS.text, fontSize: 23, fontWeight: '800', marginTop: 5 },
  closeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: COLORS.text, fontSize: 23, lineHeight: 26 },
  fieldLabel: { color: COLORS.sand, fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginBottom: 7, marginTop: 11 },
  fieldHint: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1, marginTop: 11 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, color: COLORS.text, paddingHorizontal: 13, paddingVertical: 11, fontSize: 12 },
  fieldRow: { flexDirection: 'row', gap: 10 },
  fieldHalf: { flex: 1 },
  primaryButton: { backgroundColor: COLORS.primary, borderRadius: RADII.pill, paddingVertical: 14, alignItems: 'center', marginTop: 18 },
  primaryButtonText: { color: COLORS.background, fontSize: 12, fontWeight: '900' },
  formNote: { color: COLORS.muted, fontSize: 9, textAlign: 'center', marginTop: 9 },
  detailsCard: { backgroundColor: COLORS.surface, borderRadius: 25, borderWidth: 1, borderColor: COLORS.border, padding: 22, margin: 22 },
  detailsTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17 },
  detailsFlag: { fontSize: 38 },
  detailsTitle: { color: COLORS.text, fontSize: 27, fontWeight: '900', marginTop: 7 },
  detailsDates: { color: COLORS.textSecondary, fontSize: 12, marginTop: 6 },
  detailsStats: { flexDirection: 'row', gap: 10, marginTop: 22 },
  statBox: { flex: 1, backgroundColor: COLORS.surfaceRaised, borderRadius: 15, padding: 13 },
  statLabel: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1 },
  statValue: { color: COLORS.champagne, fontSize: 14, fontWeight: '800', marginTop: 8 },
  detailsNote: { color: COLORS.textSecondary, fontSize: 11, lineHeight: 17, marginTop: 17 },
});
