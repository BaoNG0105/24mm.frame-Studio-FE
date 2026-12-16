import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import vi from '@/locales/vi/portfolio';
import en from '@/locales/en/portfolio';

i18n.use(LanguageDetector).use(initReactI18next).init({
  resources: { vi: { translation: vi }, en: { translation: en } },
  supportedLngs: ['vi', 'en'],
  fallbackLng: 'vi',
  detection: { order: ['localStorage'], caches: ['localStorage'] },
  interpolation: { escapeValue: false },
});

export default i18n;
