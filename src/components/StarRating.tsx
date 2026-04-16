import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

interface Props {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
}

export default function StarRating({ rating, reviewCount, size = 'md' }: Props) {
  const stars = Math.round(rating);
  return (
    <View style={styles.container}>
      <Text style={[styles.stars, size === 'sm' && styles.starsSmall]}>
        {'★'.repeat(stars)}{'☆'.repeat(5 - stars)}
      </Text>
      <Text style={[styles.rating, size === 'sm' && styles.ratingSmall]}>
        {rating.toFixed(1)}
      </Text>
      {reviewCount !== undefined && (
        <Text style={[styles.reviews, size === 'sm' && styles.reviewsSmall]}>
          ({reviewCount.toLocaleString()})
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  stars: {
    color: '#F9A825',
    fontSize: 14,
    letterSpacing: 1,
  },
  starsSmall: { fontSize: 11 },
  rating: {
    color: Colors.text,
    fontWeight: '600',
    fontSize: 13,
  },
  ratingSmall: { fontSize: 11 },
  reviews: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  reviewsSmall: { fontSize: 10 },
});
