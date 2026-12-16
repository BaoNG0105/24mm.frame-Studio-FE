import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import AppRouter from '@/routes/AppRouter';
import { useThemeStore } from '@/stores/themeStore';
import '@/config/i18n';
import './App.css';

export default function App() {
  const theme = useThemeStore((state) => state.theme);
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage || 'vi';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <AppRouter />;
}
