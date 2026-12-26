import React, { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { resolveUrl } from '../session';
import { colors } from '../theme';

// Ảnh bìa sách. Chưa có ảnh hoặc không đọc được (ví dụ file .svg) thì hiện tên sách trên nền xám.
export default function CoverImage({ book, style }) {
  const [failed, setFailed] = useState(false);
  const uri = resolveUrl(book.coverUrl);
  return (
    <View style={[{ backgroundColor: colors.coverEmpty, borderRadius: 4, overflow: 'hidden' }, style]}>
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%' }}
          resizeMode="cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 10 }}>
          <Text style={{ color: colors.muted, fontWeight: 'bold', textAlign: 'center' }}>{book.title}</Text>
        </View>
      )}
    </View>
  );
}
