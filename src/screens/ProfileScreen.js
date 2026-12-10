import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { getFavoriteCountryCodes } from '../services/storage';
import { getJourneys } from '../services/journeyStorage';
import { getWalletData } from '../services/walletStorage';
import { DEFAULT_PROFILE, getProfile, saveProfile } from '../services/profileStorage';
import { COLORS, RADII } from '../theme/colors';

const TRAVEL_STYLES = ['Culture', 'Nature', 'City breaks', 'Adventure', 'Slow travel'];

function ProfileStat({ value, label }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ProfileEditor({ visible, profile, onClose, onSave }) {
  const [draft, setDraft] = useState(profile || DEFAULT_PROFILE);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setDraft({
        displayName: profile?.displayName || DEFAULT_PROFILE.displayName,
        homeBase: profile?.homeBase || '',
        travelStyles: profile?.travelStyles || [],
      });
    }
  }, [visible, profile]);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function toggleTravelStyle(style) {
    const alreadySelected = draft.travelStyles.includes(style);
    if (!alreadySelected && draft.travelStyles.length >= 3) {
      Alert.alert('Choose up to three', 'Keep your profile focused by selecting up to three travel styles.');
      return;
    }
    setDraft((current) => ({
      ...current,
      travelStyles: alreadySelected
        ? current.travelStyles.filter((item) => item !== style)
        : [...current.travelStyles, style],
    }));
  }

  async function handleSave() {
    const displayName = draft.displayName.trim();
    if (!displayName) {
      Alert.alert('Name required', 'Enter a name to personalise your NOMAD profile.');
      return;
    }
    setIsSaving(true);
    const saved = await onSave({ ...draft, displayName, homeBase: draft.homeBase.trim() });
    setIsSaving(false);
    if (saved) onClose();
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={styles.keyboardAvoiding}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={styles.modalOverlay}>
          <ScrollView
            style={styles.editorScroll}
            contentContainerStyle={styles.editorScrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.editorSheet}>
              <View style={styles.handle} />
              <View style={styles.editorHeader}>
                <View>
                  <Text style={styles.eyebrow}>MAKE IT YOURS</Text>
                  <Text style={styles.editorTitle}>Edit your profile</Text>
                </View>
                <Pressable onPress={onClose} hitSlop={10} style={styles.closeButton}>
                  <Text style={styles.closeText}>×</Text>
                </Pressable>
              </View>

              <Text style={styles.fieldLabel}>DISPLAY NAME</Text>
              <TextInput
                value={draft.displayName}
                onChangeText={(value) => updateField('displayName', value)}
                placeholder="Your name"
                placeholderTextColor={COLORS.muted}
                style={styles.input}
                autoCapitalize="words"
                returnKeyType="next"
                blurOnSubmit={false}
                maxLength={32}
              />

              <Text style={styles.fieldLabel}>HOME BASE · OPTIONAL</Text>
              <TextInput
                value={draft.homeBase}
                onChangeText={(value) => updateField('homeBase', value)}
                placeholder="e.g. Reims, France"
                placeholderTextColor={COLORS.muted}
                style={styles.input}
                autoCapitalize="words"
                returnKeyType="done"
                maxLength={48}
              />

              <Text style={styles.fieldLabel}>YOUR TRAVEL STYLE · UP TO 3</Text>
              <View style={styles.styleOptions}>
                {TRAVEL_STYLES.map((style) => {
                  const selected = draft.travelStyles.includes(style);
                  return (
                    <Pressable
                      key={style}
                      onPress={() => toggleTravelStyle(style)}
                      style={({ pressed }) => [
                        styles.styleChip,
                        selected && styles.styleChipSelected,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <Text style={[styles.styleChipText, selected && styles.styleChipTextSelected]}>
                        {selected ? '✓  ' : ''}{style}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={handleSave}
                disabled={isSaving}
                style={({ pressed }) => [styles.primaryButton, (pressed || isSaving) && styles.buttonPressed]}
              >
                {isSaving ? <ActivityIndicator color={COLORS.background} /> : <Text style={styles.primaryButtonText}>Save profile</Text>}
              </Pressable>
              <Text style={styles.editorNote}>Your profile is stored locally on this device. No account is required.</Text>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [stats, setStats] = useState({ destinations: 0, trips: 0, expenses: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditorVisible, setIsEditorVisible] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    let isActive = true;
    getProfile().then((savedProfile) => {
      if (isActive) {
        setProfile(savedProfile);
        setIsLoading(false);
      }
    });
    return () => { isActive = false; };
  }, []);

  // Refresh the activity summary whenever the user returns to the Profile tab.
  useEffect(() => {
    let isActive = true;
    if (isFocused) {
      Promise.all([getFavoriteCountryCodes(), getJourneys(), getWalletData()])
        .then(([favoriteCodes, journeys, wallet]) => {
          if (isActive) {
            setStats({
              destinations: favoriteCodes.length,
              trips: journeys.length,
              expenses: wallet.expenses.length,
            });
          }
        });
    }
    return () => { isActive = false; };
  }, [isFocused]);

  async function handleSaveProfile(nextProfile) {
    const saved = await saveProfile(nextProfile);
    if (!saved) {
      Alert.alert('Unable to save', 'Your profile could not be saved. Please try again.');
      return false;
    }
    setProfile(nextProfile);
    return true;
  }

  const initials = profile.displayName.trim().charAt(0).toUpperCase() || 'N';
  const travelStyleText = profile.travelStyles.length > 0
    ? profile.travelStyles.join('  ·  ')
    : 'Add your favourite ways to travel';

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingScreen} edges={['top', 'left', 'right']}>
        <ActivityIndicator color={COLORS.primary} size="large" />
        <Text style={styles.loadingText}>Opening your profile…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.eyebrow}>MAKE IT YOURS</Text>
            <Text style={styles.pageTitle}>Profile</Text>
          </View>
          <View style={styles.brandPill}><Text style={styles.brandText}>NOMAD</Text></View>
        </View>
        <Text style={styles.subtitle}>Your travel preferences, all in one place.</Text>

        <View style={styles.identityCard}>
          <View style={styles.identityTop}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
            <View style={styles.identityCopy}>
              <Text style={styles.identityEyebrow}>NOMAD TRAVELLER</Text>
              <Text style={styles.displayName}>{profile.displayName}</Text>
              <Text style={styles.homeBase}>{profile.homeBase || 'Your next adventure starts anywhere.'}</Text>
            </View>
            <View style={styles.localBadge}><Text style={styles.localBadgeText}>LOCAL</Text></View>
          </View>
          <Pressable
            onPress={() => setIsEditorVisible(true)}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Text style={styles.editButtonText}>Edit profile  ↗</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Your NOMAD activity</Text>
          <Text style={styles.sectionHint}>ON THIS DEVICE</Text>
        </View>
        <View style={styles.statsRow}>
          <ProfileStat value={stats.destinations} label="SAVED PLACES" />
          <ProfileStat value={stats.trips} label="JOURNEYS" />
          <ProfileStat value={stats.expenses} label="EXPENSES" />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Travel style</Text>
          <Text style={styles.sectionHint}>YOUR PREFERENCES</Text>
        </View>
        <View style={styles.preferenceCard}>
          <View style={styles.preferenceIcon}><Text style={styles.preferenceIconText}>✦</Text></View>
          <View style={styles.preferenceCopy}>
            <Text style={styles.preferenceTitle}>How you like to travel</Text>
            <Text style={styles.preferenceDescription}>{travelStyleText}</Text>
          </View>
          <Pressable onPress={() => setIsEditorVisible(true)} hitSlop={10} style={styles.smallEditButton}>
            <Text style={styles.smallEditText}>Edit</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>About your data</Text>
        </View>
        <View style={styles.dataCard}>
          <View style={styles.dataIcon}><Text style={styles.dataIconText}>⌂</Text></View>
          <View style={styles.dataCopy}>
            <Text style={styles.dataTitle}>Stored on this device</Text>
            <Text style={styles.dataDescription}>Your profile, saved destinations, journeys and Wallet entries use local storage. NOMAD does not require an account for this version.</Text>
          </View>
        </View>
        <Text style={styles.footerText}>NOMAD · EXPLORE ANYWHERE. MANAGE EVERYWHERE.</Text>
      </ScrollView>

      <ProfileEditor
        visible={isEditorVisible}
        profile={profile}
        onClose={() => setIsEditorVisible(false)}
        onSave={handleSaveProfile}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  loadingScreen: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: COLORS.textSecondary, marginTop: 12, fontSize: 12 },
  content: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 32 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { color: COLORS.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.7 },
  pageTitle: { color: COLORS.text, fontSize: 31, fontWeight: '900', marginTop: 7 },
  brandPill: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.pill, backgroundColor: COLORS.surface, paddingHorizontal: 13, paddingVertical: 8 },
  brandText: { color: COLORS.sand, fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  subtitle: { color: COLORS.textSecondary, fontSize: 12, marginTop: 7, marginBottom: 22 },
  identityCard: { backgroundColor: COLORS.surface, borderRadius: RADII.large, borderWidth: 1, borderColor: COLORS.border, padding: 18 },
  identityTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 58, height: 58, borderRadius: 19, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.background, fontSize: 25, fontWeight: '900' },
  identityCopy: { flex: 1, marginLeft: 13 },
  identityEyebrow: { color: COLORS.primary, fontSize: 8, fontWeight: '900', letterSpacing: 1.4 },
  displayName: { color: COLORS.text, fontSize: 18, fontWeight: '900', marginTop: 4 },
  homeBase: { color: COLORS.textSecondary, fontSize: 11, marginTop: 4 },
  localBadge: { backgroundColor: COLORS.surfaceRaised, borderRadius: RADII.pill, paddingHorizontal: 8, paddingVertical: 5 },
  localBadgeText: { color: COLORS.sand, fontSize: 7, fontWeight: '900', letterSpacing: 1 },
  editButton: { alignSelf: 'flex-start', marginTop: 18, borderRadius: RADII.pill, backgroundColor: COLORS.surfaceRaised, paddingHorizontal: 14, paddingVertical: 10 },
  editButtonText: { color: COLORS.primary, fontSize: 11, fontWeight: '900' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 25, marginBottom: 11 },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '900' },
  sectionHint: { color: COLORS.muted, fontSize: 8, fontWeight: '900', letterSpacing: 1.2 },
  statsRow: { flexDirection: 'row', gap: 9 },
  statCard: { flex: 1, minHeight: 82, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.medium, paddingHorizontal: 10, paddingVertical: 13, justifyContent: 'center' },
  statValue: { color: COLORS.primary, fontSize: 23, fontWeight: '900' },
  statLabel: { color: COLORS.muted, fontSize: 7, fontWeight: '900', letterSpacing: 0.8, marginTop: 5 },
  preferenceCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.medium, padding: 14 },
  preferenceIcon: { width: 39, height: 39, borderRadius: 13, backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  preferenceIconText: { color: COLORS.primary, fontSize: 19 },
  preferenceCopy: { flex: 1, marginLeft: 11 },
  preferenceTitle: { color: COLORS.text, fontSize: 11, fontWeight: '800' },
  preferenceDescription: { color: COLORS.textSecondary, fontSize: 10, marginTop: 5, lineHeight: 15 },
  smallEditButton: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.pill, paddingHorizontal: 11, paddingVertical: 7 },
  smallEditText: { color: COLORS.primary, fontSize: 9, fontWeight: '800' },
  dataCard: { flexDirection: 'row', backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.medium, padding: 15 },
  dataIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  dataIconText: { color: COLORS.primary, fontSize: 19 },
  dataCopy: { flex: 1, marginLeft: 11 },
  dataTitle: { color: COLORS.text, fontSize: 11, fontWeight: '800' },
  dataDescription: { color: COLORS.textSecondary, fontSize: 10, lineHeight: 15, marginTop: 5 },
  footerText: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1, textAlign: 'center', marginTop: 25 },
  keyboardAvoiding: { flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  editorScroll: { flexGrow: 0, maxHeight: '100%' },
  editorScrollContent: { flexGrow: 1, justifyContent: 'flex-end', paddingTop: 24, paddingBottom: 12 },
  editorSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 27, borderTopRightRadius: 27, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 21, paddingTop: 12, paddingBottom: 28 },
  handle: { width: 39, height: 4, borderRadius: 2, alignSelf: 'center', backgroundColor: COLORS.muted, marginBottom: 19 },
  editorHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  editorTitle: { color: COLORS.text, fontSize: 23, fontWeight: '900', marginTop: 5 },
  closeButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surfaceRaised },
  closeText: { color: COLORS.text, fontSize: 23, lineHeight: 26 },
  fieldLabel: { color: COLORS.sand, fontSize: 9, fontWeight: '900', letterSpacing: 1.1, marginTop: 13, marginBottom: 7 },
  input: { backgroundColor: COLORS.background, borderColor: COLORS.border, borderWidth: 1, borderRadius: 13, color: COLORS.text, paddingHorizontal: 13, paddingVertical: 12, fontSize: 12 },
  styleOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 3 },
  styleChip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: RADII.pill, paddingHorizontal: 13, paddingVertical: 10, backgroundColor: COLORS.background },
  styleChipSelected: { backgroundColor: COLORS.surfaceSoft, borderColor: COLORS.primary },
  styleChipText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
  styleChipTextSelected: { color: COLORS.champagne },
  primaryButton: { minHeight: 46, backgroundColor: COLORS.primary, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center', marginTop: 21 },
  primaryButtonText: { color: COLORS.background, fontSize: 12, fontWeight: '900' },
  buttonPressed: { opacity: 0.75 },
  editorNote: { color: COLORS.muted, fontSize: 9, lineHeight: 14, textAlign: 'center', marginTop: 10 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
});
