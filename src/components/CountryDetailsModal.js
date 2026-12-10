import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../theme/colors';

function DetailRow({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value || 'Not available'}</Text>
    </View>
  );
}

export default function CountryDetailsModal({ country, visible, onClose, isFavorite, onFavoritePress }) {
  if (!country) return null;

  const languageText = country.languages?.length ? country.languages.join(', ') : 'Not available';
  const populationText = country.population
    ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(country.population)
    : 'Not available';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close country details" />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
            <View style={styles.topRow}>
              <Text style={styles.eyebrow}>COUNTRY PROFILE</Text>
              <Pressable onPress={onClose} style={styles.closeButton} accessibilityRole="button" accessibilityLabel="Close">
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>
            <Text style={styles.flag}>{country.flag}</Text>
            <Text style={styles.countryName}>{country.name}</Text>
            <Text style={styles.region}>{[country.region, country.subregion].filter(Boolean).join(' · ')}</Text>
            <View style={styles.detailsCard}>
              <DetailRow label="Capital" value={country.capital || 'Not listed'} />
              <DetailRow label="Currency" value={[country.currencyCode, country.currencyName].filter(Boolean).join(' · ')} />
              <DetailRow label="Languages" value={languageText} />
              <DetailRow label="Population" value={populationText} />
              <DetailRow label="ISO code" value={country.cca2} />
            </View>
            <Pressable
              onPress={() => onFavoritePress(country.cca2)}
              style={({ pressed }) => [styles.favoriteCta, isFavorite && styles.favoriteCtaActive, pressed && styles.pressed]}
            >
              <Text style={[styles.favoriteCtaText, isFavorite && styles.favoriteCtaTextActive]}>
                {isFavorite ? '★  Saved to favorites' : '☆  Save to favorites'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.68)' },
  sheet: { maxHeight: '82%', backgroundColor: COLORS.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: COLORS.border },
  handle: { width: 42, height: 4, borderRadius: 2, backgroundColor: COLORS.muted, alignSelf: 'center', marginTop: 10 },
  content: { padding: 24, paddingBottom: 36 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: COLORS.primary, fontSize: 10, letterSpacing: 1.8, fontWeight: '800' },
  closeButton: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  closeText: { color: COLORS.text, fontSize: 25, lineHeight: 27 },
  flag: { fontSize: 52, marginTop: 22 },
  countryName: { color: COLORS.text, fontSize: 26, fontWeight: '800', marginTop: 10 },
  region: { color: COLORS.primary, fontSize: 13, marginTop: 5, fontWeight: '700' },
  detailsCard: { backgroundColor: COLORS.surfaceRaised, borderRadius: RADII.medium, paddingHorizontal: 16, marginTop: 22 },
  detailRow: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  detailLabel: { color: COLORS.muted, fontSize: 11, marginBottom: 4 },
  detailValue: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  favoriteCta: { marginTop: 18, borderRadius: RADII.pill, borderWidth: 1, borderColor: COLORS.primary, paddingVertical: 15, alignItems: 'center' },
  favoriteCtaActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  favoriteCtaText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  favoriteCtaTextActive: { color: COLORS.background },
  pressed: { opacity: 0.7 },
});
