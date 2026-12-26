import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Button, Input, Message } from '../components/ui';
import { register } from '../api';
import { isEmail } from '../format';
import { colors } from '../theme';

// Màn hình đăng ký tài khoản mới (tài khoản mới luôn có role "user")
export default function RegisterScreen({ onRegistered, onGoLogin }) {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', error: false });

  async function submit() {
    const u = username.trim();
    if (!/^[A-Za-z0-9_]{3,30}$/.test(u)) {
      return setMsg({ text: 'Tên đăng nhập 3-30 ký tự: chữ, số hoặc dấu _', error: true });
    }
    if (!name.trim() || !isEmail(email)) {
      return setMsg({ text: 'Nhập họ tên và email hợp lệ', error: true });
    }
    if (password.length < 6) {
      return setMsg({ text: 'Mật khẩu tối thiểu 6 ký tự', error: true });
    }
    if (password !== confirm) {
      return setMsg({ text: 'Mật khẩu nhập lại không khớp', error: true });
    }
    setBusy(true);
    setMsg({ text: 'Đang tạo tài khoản…', error: false });
    try {
      const user = await register({ username: u, name: name.trim(), email: email.trim(), password });
      setPassword('');
      setConfirm('');
      setMsg({ text: '', error: false });
      onRegistered(user);
    } catch (e) {
      setMsg({ text: e.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Tạo tài khoản</Text>
      <Input placeholder="Tên đăng nhập" value={username} onChangeText={setUsername}
        autoCapitalize="none" autoCorrect={false} />
      <Input placeholder="Họ tên" value={name} onChangeText={setName} />
      <Input placeholder="Email" value={email} onChangeText={setEmail}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <Input placeholder="Mật khẩu (tối thiểu 6 ký tự)" value={password} onChangeText={setPassword} secureTextEntry />
      <Input placeholder="Nhập lại mật khẩu" value={confirm} onChangeText={setConfirm} secureTextEntry />
      <Button title="Đăng ký" onPress={submit} disabled={busy} />
      <Message text={msg.text} error={msg.error} />
      <TouchableOpacity onPress={onGoLogin} style={{ marginTop: 20 }}>
        <Text style={styles.link}>Đã có tài khoản? Đăng nhập</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { padding: 24 },
  heading: { fontSize: 26, fontWeight: 'bold', color: colors.text, marginBottom: 20 },
  link: { color: colors.primary, fontSize: 15 },
});