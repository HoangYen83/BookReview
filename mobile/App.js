import React, { useEffect, useState } from 'react';
import {
  BackHandler, Modal, Platform, StatusBar, StyleSheet, Text, TextInput,
  TouchableOpacity, View,
} from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import BookDetailScreen from './src/screens/BookDetailScreen';
import ContactScreen from './src/screens/ContactScreen';
import { logout } from './src/api';
import { getServer, getUser, setServer } from './src/session';
import { colors } from './src/theme';

const TITLES = { Home: 'BookReview', Detail: 'Chi tiết sách', Login: 'Đăng nhập', Register: 'Đăng ký', Contact: 'Ý kiến và liên hệ' };

// Điều hướng tự viết đơn giản: một "ngăn xếp" các màn hình, không cần thư viện navigation.
export default function App() {
  const [stack, setStack] = useState([{ name: 'Home' }]);
  const [user, setUser] = useState(getUser());
  const [menuOpen, setMenuOpen] = useState(false);
  const [serverOpen, setServerOpen] = useState(false);
  const [serverText, setServerText] = useState('');
  const [serverVersion, setServerVersion] = useState(0); // tăng khi đổi server để tải lại dữ liệu

  const push = (name, params) => setStack((s) => [...s, { name, params }]);
  const replace = (name, params) => setStack((s) => [...s.slice(0, -1), { name, params }]);
  const pop = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));

  // Nút Back của Android: quay về màn hình trước, ở màn hình chính thì thoát app như bình thường
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) { pop(); return true; }
      return false;
    });
    return () => sub.remove();
  }, [stack.length]);

  const top = stack.length - 1;
  const current = stack[top];

  function doLogout() {
    logout();
    setUser(null);
  }

  function onMenuAction(action) {
    setMenuOpen(false);
    if (action === 'login') {
      if (user) doLogout(); else push('Login');
    } else if (action === 'register') {
      push('Register');
    } else if (action === 'contact') {
      push('Contact');
    } else if (action === 'server') {
      setServerText(getServer());
      setServerOpen(true);
    }
  }

  function saveServer() {
    setServer(serverText);
    setServerOpen(false);
    setServerVersion((v) => v + 1);
  }

  function renderScreen(s) {
    switch (s.name) {
      case 'Home':
        return (
          <HomeScreen
            user={user}
            serverVersion={serverVersion}
            onOpenBook={(id) => push('Detail', { bookId: id })}
            onChangeServer={() => onMenuAction('server')}
          />
        );
      case 'Detail':
        return <BookDetailScreen bookId={s.params.bookId} user={user} />;
      case 'Login':
        return <LoginScreen onLoggedIn={(u) => { setUser(u); pop(); }} onGoRegister={() => replace('Register')} />;
      case 'Register':
        return <RegisterScreen onRegistered={(u) => { setUser(u); pop(); }} onGoLogin={() => replace('Login')} />;
      case 'Contact':
        return <ContactScreen user={user} />;
      default:
        return null;
    }
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

      {/* Thanh tiêu đề */}
      <View style={styles.header}>
        {top > 0 ? (
          <TouchableOpacity onPress={pop} style={styles.headerBtn}>
            <Text style={styles.headerIcon}>←</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerBtn} />
        )}
        <Text style={styles.headerTitle}>{TITLES[current.name]}</Text>
        <TouchableOpacity onPress={() => setMenuOpen(true)} style={styles.headerBtn}>
          <Text style={styles.headerIcon}>⋮</Text>
        </TouchableOpacity>
      </View>

      {/* Mọi màn hình trong ngăn xếp được giữ lại; chỉ màn trên cùng hiện (giữ nguyên ô tìm kiếm khi quay lại) */}
      {stack.map((s, i) => (
        <View key={i} style={{ flex: 1, display: i === top ? 'flex' : 'none' }}>
          {renderScreen(s)}
        </View>
      ))}

      {/* Menu ⋮ */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setMenuOpen(false)}>
          <View style={styles.menu}>
            <MenuItem label={user ? 'Đăng xuất' : 'Đăng nhập'} onPress={() => onMenuAction('login')} />
            {!user && <MenuItem label="Đăng ký" onPress={() => onMenuAction('register')} />}
            <MenuItem label="Liên hệ" onPress={() => onMenuAction('contact')} />
            <MenuItem label="Địa chỉ server" onPress={() => onMenuAction('server')} />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Hộp thoại đổi địa chỉ server */}
      <Modal visible={serverOpen} transparent animationType="fade" onRequestClose={() => setServerOpen(false)}>
        <View style={[styles.overlay, { justifyContent: 'center', alignItems: 'center' }]}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Địa chỉ server</Text>
            <Text style={styles.dialogHint}>
              Android Emulator: http://10.0.2.2:3000{'\n'}Điện thoại thật: http://IP-máy-tính:3000
            </Text>
            <TextInput
              style={styles.dialogInput}
              value={serverText}
              onChangeText={setServerText}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
              <TouchableOpacity onPress={() => setServerOpen(false)} style={styles.dialogBtn}>
                <Text style={{ color: colors.muted }}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveServer} style={styles.dialogBtn}>
                <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function MenuItem({ label, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.menuItem}>
      <Text style={{ fontSize: 16, color: colors.text }}>{label}</Text>
    </TouchableOpacity>
  );
}

const STATUS_PAD = Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 44;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingTop: STATUS_PAD,
    height: 56 + STATUS_PAD,
  },
  headerBtn: { width: 48, alignItems: 'center', justifyContent: 'center', height: 56 },
  headerIcon: { color: colors.white, fontSize: 24 },
  headerTitle: { flex: 1, color: colors.white, fontSize: 19, fontWeight: 'bold' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  menu: {
    position: 'absolute',
    top: STATUS_PAD + 48,
    right: 8,
    backgroundColor: colors.card,
    borderRadius: 6,
    minWidth: 180,
    elevation: 8,
    paddingVertical: 4,
  },
  menuItem: { paddingVertical: 14, paddingHorizontal: 16 },
  dialog: { backgroundColor: colors.card, borderRadius: 8, padding: 20, width: '88%' },
  dialogTitle: { fontSize: 18, fontWeight: 'bold', color: colors.text, marginBottom: 6 },
  dialogHint: { color: colors.muted, fontSize: 13, marginBottom: 10 },
  dialogInput: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 6, padding: 10,
    fontSize: 16, color: colors.text, marginBottom: 12,
  },
  dialogBtn: { paddingVertical: 8, paddingHorizontal: 14 },
});