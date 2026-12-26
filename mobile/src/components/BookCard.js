import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import CoverImage from './CoverImage';
import { ratingText } from '../format';
import { colors, radius } from '../theme';

// Thẻ sách trong lưới ở màn hình chính
export default function BookCard({ book, width, onPress }) {
  return (
    <TouchableOpacity style={[styles.card, { width }]} onPress={onPress} activeOpacity={0.8}>
      <CoverImage book={book} style={{ width: '100%', height: width * 1.35 }} />
      <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
      <Text style={styles.meta} numberOfLines={2}>{book.author} · {book.category}</Text>
      <Text style={styles.rating}>★ {ratingText(book.avgRating)} ({book.reviewCount})</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius,
    padding: 8,
  },
  title: { marginTop: 8, fontSize: 15, fontWeight: 'bold', color: colors.text },
  meta: { fontSize: 12, color: colors.muted },
  rating: { marginTop: 2, fontSize: 13, color: colors.accent },
});
