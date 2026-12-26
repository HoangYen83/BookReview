import React, { useEffect, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import BookCard from '../components/BookCard';
import { Loading } from '../components/ui';
import { getBooks, getCategories } from '../api';
import { colors } from '../theme';

const RATING_FILTERS = [
  { label: 'Tất cả các đánh giá', value: 0 },
  { label: 'Từ 4 sao', value: 4 },
  { label: 'Từ 3 sao', value: 3 },
  { label: 'Từ 2 sao', value: 2 },
];

// Màn hình chính: danh sách sách + tìm kiếm + lọc theo thể loại / điểm đánh giá
export default function HomeScreen({ user, serverVersion, onOpenBook, onChangeServer }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [categories, setCategories] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { width } = useWindowDimensions();

  // Responsive: số cột tăng theo chiều rộng màn hình
  const columns = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const gap = 10;
  const cardWidth = (width - gap * (columns + 1)) / columns;

  // Thể loại: tải lại khi đổi server
  useEffect(() => {
    let alive = true;
    getCategories().then((c) => alive && setCategories(c)).catch(() => { });
    return () => { alive = false; };
  }, [serverVersion]);

  // Sách: tải lại khi đổi từ khóa (chờ 0,4 giây sau lần gõ cuối) hoặc bộ lọc
  useEffect(() => {
    let alive = true;
    setLoading(true);
    const timer = setTimeout(() => {
      getBooks({ q: query.trim(), category, minRating })
        .then((list) => { if (alive) { setBooks(list); setError(''); } })
        .catch((e) => { if (alive) { setBooks([]); setError(e.message); } })
        .finally(() => alive && setLoading(false));
    }, query ? 400 : 0);
    return () => { alive = false; clearTimeout(timer); };
  }, [query, category, minRating, serverVersion]);

  const welcome = user ? `Xin chào, ${user.name}` : 'Chào mừng bạn đến với BookReview';

  const header = (
    <View style={{ paddingHorizontal: gap }}>
      <Text style={styles.welcome}>{welcome}</Text>
      <TextInput
        style={styles.search}
        placeholder="Tìm theo tên sách hoặc tác giả"
        placeholderTextColor="#999"
        value={query}
        onChangeText={setQuery}
        returnKeyType="search"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        <Chip label="Tất cả thể loại" active={category === ''} onPress={() => setCategory('')} />
        {categories.map((c) => (
          <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
        {RATING_FILTERS.map((r) => (
          <Chip key={r.value} label={r.label} active={minRating === r.value} onPress={() => setMinRating(r.value)} />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <FlatList
      key={columns}                      // đổi số cột thì FlatList cần key mới
      data={books}
      numColumns={columns}
      keyExtractor={(b) => String(b.id)}
      ListHeaderComponent={header}
      ListEmptyComponent={
        loading ? <Loading /> : (
          <View>
            <Text style={styles.empty}>{error || 'Không tìm thấy sách phù hợp'}</Text>
            {error ? (
              <TouchableOpacity style={styles.retry} onPress={onChangeServer}>
                <Text style={{ color: colors.white }}>Đổi địa chỉ server</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )
      }
      columnWrapperStyle={columns > 1 ? { gap, paddingHorizontal: gap, marginBottom: gap } : undefined}
      renderItem={({ item }) => (
        <BookCard book={item} width={cardWidth} onPress={() => onOpenBook(item.id)} />
      )}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingVertical: gap }}
    />
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: colors.white }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  welcome: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginBottom: 10 },
  search: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 10,
  },
  chips: { marginBottom: 8, flexGrow: 0 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontSize: 14 },
  empty: { textAlign: 'center', color: colors.muted, fontSize: 16, padding: 24 },
});