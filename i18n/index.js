// i18n/index.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import tr from './tr.json';
import en from './en.json';

// (Opsiyonel) cihaz diline göre otomatik seçim
let startLng = 'tr';
try {
  // expo install expo-localization
  const Localization = require('expo-localization');
  const loc = (Localization?.locale || '').toLowerCase();
  startLng = loc.startsWith('tr') ? 'tr' : 'en';
} catch (_) {
  // expo-localization yoksa 'tr' kalır
}

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  lng: startLng,           // otomatik ya da sabit 'tr'
  fallbackLng: 'en',
  resources: { tr: { translation: tr }, en: { translation: en } },
  interpolation: { escapeValue: false },
});

export default i18n;
