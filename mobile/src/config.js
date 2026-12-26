import { NativeModules, Platform } from 'react-native';

// Cổng của website BookReview (server Node.js)
export const SERVER_PORT = 3000;

// Thời gian chờ tối đa cho mỗi request (mili giây)
export const REQUEST_TIMEOUT = 10000;

const IPV4 = /^(\d{1,3}\.){3}\d{1,3}$/;

// Lấy phần "máy chủ" từ một địa chỉ, ví dụ "exp://192.168.1.10:8081" hoặc "192.168.1.10:8081" -> "192.168.1.10"
function hostOf(url) {
  const m = /^(?:[a-z][a-z0-9+.-]*:\/\/)?([^/:?#]+)/i.exec(String(url || ''));
  return m ? m[1] : '';
}

/**
 * Tự đoán địa chỉ website: máy tính chạy Expo (Metro, cổng 8081) cũng là máy chạy website,
 * nên chỉ cần lấy IP của Metro rồi đổi cổng thành 3000. Không phải gõ IP vào code.
 * `candidates` là các địa chỉ có thể chứa IP máy tính; lấy IP đầu tiên tìm được.
 */
export function pickServer(candidates, os) {
  for (const c of candidates) {
    const host = hostOf(c);
    if (IPV4.test(host) && host !== '127.0.0.1') return `http://${host}:${SERVER_PORT}`;
  }
  // Không đoán được: dùng giá trị dự phòng (máy ảo Android thấy máy tính qua 10.0.2.2)
  return os === 'android' ? `http://10.0.2.2:${SERVER_PORT}` : `http://localhost:${SERVER_PORT}`;
}

export const serverFromBundleUrl = (url, os) => pickServer([url], os);

// Cách 1: địa chỉ file bundle mà React Native tải (có ở nhiều phiên bản)
function bundleUrl() {
  try {
    const sc = NativeModules.SourceCode;
    if (!sc) return null;
    if (sc.scriptURL) return sc.scriptURL;
    if (typeof sc.getConstants === 'function') return (sc.getConstants() || {}).scriptURL;
  } catch (e) { /* bỏ qua */ }
  return null;
}

// Cách 2: thông tin của Expo (có sẵn trong mọi project Expo; project RN thuần thì bỏ qua)
function expoUrls() {
  try {
    const C = require('expo-constants').default;
    const cfg = C.expoConfig || {};
    const m = C.manifest || {};
    return [cfg.hostUri, C.linkingUri, C.experienceUrl, m.debuggerHost, m.hostUri];
  } catch (e) {
    return [];
  }
}

// Muốn cố định một địa chỉ thì thay cả biểu thức bên phải bằng chuỗi, ví dụ 'http://192.168.1.10:3000'.
// (Hoặc đổi ngay trong app: menu ⋮ > Địa chỉ server, hoặc nút "Đổi địa chỉ server" khi báo lỗi kết nối)
export const DEFAULT_SERVER = pickServer([bundleUrl(), ...expoUrls()], Platform.OS);