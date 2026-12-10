import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../theme/colors';

function CountryCard({ country, isFavorite, onPress, onFavoritePress }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.flag}>{country.flag}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? `Remove ${country.name} from favorites` : `Add ${country.name} to favorites`}
          onPress={() => onFavoritePress(country.cca2)}
          style={({ pressed }) => [styles.favoriteButton, pressed && styles.pressed]}
          hitSlop={8}
        >
          <Text style={[styles.favoriteIcon, isFavorite && styles.favoriteActive]}>
            {isFavorite ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>
      <Text style={styles.countryName} numberOfLines={2}>{country.name}</Text>
      <Text style={styles.capital} numberOfLines={1}>{country.capital || 'Capital not listed'}</Text>
      <View style={styles.cardFooter}>
        <Text style={styles.region} numberOfLines={1}>{country.region || country.subregion}</Text>
        <Pressable
          onPress={() => onPress(country)}
          accessibilityRole="button"
          accessibilityLabel={`View details for ${country.name}`}
          style={({ pressed }) => [styles.detailsButton, pressed && styles.pressed]}
        >
          <Text style={styles.detailsButtonText}>↗</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 166,
    padding: 14,
    borderRadius: RADII.medium,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  flag: { fontSize: 30 },
  favoriteButton: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surfaceRaised },
  favoriteIcon: { color: COLORS.textSecondary, fontSize: 19 },
  favoriteActive: { color: COLORS.accent },
  countryName: { color: COLORS.text, fontSize: 15, lineHeight: 19, fontWeight: '700', minHeight: 38 },
  capital: { color: COLORS.textSecondary, fontSize: 12, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  region: { color: COLORS.primary, fontSize: 10, fontWeight: '700', flex: 1, marginRight: 6 },
  detailsButton: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.surfaceSoft },
  detailsButtonText: { color: COLORS.primary, fontSize: 16, fontWeight: '700' },
  pressed: { opacity: 0.65, transform: [{ scale: 0.97 }] },
});

export default memo(CountryCard);
