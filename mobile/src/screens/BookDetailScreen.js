import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CoverImage from '../components/CoverImage';
import { Button, Input, Loading, Message } from '../components/ui';
import { getBookDetail, postComment } from '../api';
import { dateTime, isEmail, ratingText, stars } from '../format';
import { colors, radius } from '../theme';

// Màn hình nội dung: chi tiết sách + bình luận công khai + form bình luận/đánh giá
export default function BookDetailScreen({ bookId, user }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState('');
  const [name, setName] = useState(user ? user.name : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', error: false });

  const load = useCallback(() => {
    return getBookDetail(bookId)
      .then((d) => { setDetail(d); setError(''); })
      .catch((e) => setError(e.message));
  }, [bookId]);

  useEffect(() => { load(); }, [load]);

  async function submit() {
    if (!name.trim() || !content.trim() || !isEmail(email)) {
      setMsg({ text: 'Nhập đủ họ tên, email hợp lệ và nội dung bình luận', error: true });
      return;
    }
    setBusy(true);
    setMsg({ text: 'Đang gửi…', error: false });
    try {
      await postComment(bookId, { name: name.trim(), email: email.trim(), content: content.trim(), rating });
      setContent('');
      setMsg({ text: 'Đã gửi bình luận. Cảm ơn bạn!', error: false });
      await load(); // tải lại để thấy bình luận mới và điểm trung bình mới
    } catch (e) {
      setMsg({ text: e.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  if (error && !detail) return <Text style={styles.error}>{error}</Text>;
  if (!detail) return <Loading />;
  const { book, comments } = detail;

  return (
    <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
      <CoverImage book={book} style={styles.cover} />
      <Text style={styles.title}>{book.title}</Text>
      <Text style={styles.author}>Tác giả: {book.author}</Text>
      <Text style={styles.category}>{book.category}</Text>
      <Text style={styles.rating}>★ {ratingText(book.avgRating)} / 5 ({book.reviewCount} đánh giá)</Text>
      <Text style={styles.desc}>{book.description}</Text>

      <Text style={styles.heading}>Gửi bình luận và đánh giá</Text>
      <Input placeholder="Họ tên" value={name} onChangeText={setName} />
      <Input placeholder="Email" value={email} onChangeText={setEmail}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <Text style={styles.label}>Điểm đánh giá</Text>
      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <TouchableOpacity key={n} onPress={() => setRating(n)}>
            <Text style={[styles.star, { color: n <= rating ? colors.accent : '#BBB' }]}>★</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Input placeholder="Nội dung bình luận" value={content} onChangeText={setContent} multiline />
      <Button title="Gửi bình luận" onPress={submit} disabled={busy} />
      <Message text={msg.text} error={msg.error} />

      <Text style={styles.heading}>Các bình luận</Text>
      {comments.length === 0 && <Text style={{ color: colors.muted }}>Chưa có bình luận nào. Hãy là người đầu tiên!</Text>}
      {comments.map((c) => (
        <View key={c.id} style={styles.comment}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.cName}>{c.name}</Text>
            <Text style={{ color: colors.accent }}>{stars(c.rating)}</Text>
          </View>
          <Text style={{ color: colors.text, marginTop: 4 }}>{c.content}</Text>
          <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>{dateTime(c.createdAt)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { padding: 16 },
  error: { color: colors.error, padding: 24, fontSize: 16, textAlign: 'center' },
  cover: { width: 170, height: 255, alignSelf: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginTop: 16 },
  author: { fontSize: 16, color: colors.text, marginTop: 4 },
  category: { color: colors.primary, fontWeight: 'bold', marginTop: 6 },
  rating: { color: colors.accent, fontSize: 16, marginTop: 6 },
  desc: { fontSize: 16, color: colors.text, lineHeight: 23, marginTop: 10 },
  heading: { fontSize: 20, fontWeight: 'bold', color: colors.text, marginTop: 28, marginBottom: 10 },
  label: { color: colors.muted, fontSize: 14 },
  starRow: { flexDirection: 'row', marginBottom: 12 },
  star: { fontSize: 36, marginRight: 4 },
  comment: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius,
    padding: 12,
    marginBottom: 10,
  },
  cName: { fontWeight: 'bold', color: colors.text, fontSize: 15 },
});
