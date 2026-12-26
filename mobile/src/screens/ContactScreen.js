import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Button, Input, Message } from '../components/ui';
import { sendContact } from '../api';
import { isEmail } from '../format';
import { colors } from '../theme';

// Màn hình ý kiến và liên hệ: gửi góp ý tới website
export default function ContactScreen({ user }) {
  const [name, setName] = useState(user ? user.name : '');
  const [email, setEmail] = useState(user ? user.email : '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ text: '', error: false });

  async function submit() {
    if (!name.trim() || !message.trim() || !isEmail(email)) {
      setMsg({ text: 'Nhập đủ họ tên, email hợp lệ và nội dung', error: true });
      return;
    }
    setBusy(true);
    setMsg({ text: 'Đang gửi…', error: false });
    try {
      const text = await sendContact({ name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() });
      setSubject('');
      setMessage('');
      setMsg({ text: text || 'Cảm ơn bạn! Ý kiến đã được gửi.', error: false });
    } catch (e) {
      setMsg({ text: e.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.box} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>Gửi ý kiến liên hệ</Text>
      <Input placeholder="Họ tên" value={name} onChangeText={setName} />
      <Input placeholder="Email" value={email} onChangeText={setEmail}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
      <Input placeholder="Tiêu đề" value={subject} onChangeText={setSubject} />
      <Input placeholder="Nội dung" value={message} onChangeText={setMessage} multiline />
      <Button title="Gửi liên hệ" onPress={submit} disabled={busy} />
      <Message text={msg.text} error={msg.error} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  box: { padding: 20 },
  heading: { fontSize: 24, fontWeight: 'bold', color: colors.text, marginBottom: 16 },
});
