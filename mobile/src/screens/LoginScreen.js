import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Button, Input, Message } from '../components/ui';
import { login } from '../api';
import { getServer } from '../session';
import { colors } from '../theme';

// Màn hình đăng nhập bằng username + password (phân biệt user / admin theo role)
export default function LoginScreen({ onLoggedIn, onGoRegister }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', error: false });

  async function submit() {
    if (!username.trim() || !password) {
      setMsg({ text: 'Nhập tên đăng nhập và mật khẩu', error: true });
      return;
    }
    setBusy(true);
    setMsg({ text: 'Đang đăng nhập…', error: false });
    try {
      const user = await login(username.trim(), password);
      setPassword('');
      setMsg({ text: '', error: false });
      onLoggedIn(user);
    } catch (e) {
      setMsg({ text: e.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Đăng nhập</Text>
      <Input placeholder="Tên đăng nhập" value={username} onChangeText={setUsername}
        autoCapitalize="none" autoCorrect={false} />
      <Input placeholder="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Đăng nhập" onPress={submit} disabled={busy} />
      <Message text={msg.text} error={msg.error} />
      <TouchableOpacity onPress={onGoRegister} style={{ marginTop: 20 }}>
        <Text style={styles.link}>Chưa có tài khoản? Đăng ký</Text>
      </TouchableOpacity>
      <Text style={styles.server}>Server: {getServer()}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { padding: 24 },
  heading: { fontSize: 26, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
  link: { color: colors.primary, fontSize: 15 },
  server: { marginTop: 24, fontSize: 12, color: colors.muted },
});