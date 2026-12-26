import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { colors, radius } from '../theme';

// Các thành phần giao diện nhỏ dùng lại ở nhiều màn hình

export function Button({ title, onPress, disabled }) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && { opacity: 0.6 }]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function Input(props) {
  return (
    <TextInput
      placeholderTextColor="#999"
      {...props}
      style={[styles.input, props.multiline && { minHeight: 100, textAlignVertical: 'top' }, props.style]}
    />
  );
}

export function Message({ text, error }) {
  if (!text) return null;
  return <Text style={{ color: error ? colors.error : colors.primary, marginTop: 10, fontSize: 14 }}>{text}</Text>;
}

export function Loading() {
  return <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />;
}

const styles = StyleSheet.create({
  button: { backgroundColor: colors.primary, borderRadius: 6, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: colors.white, fontSize: 16 },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 12,
  },
});
