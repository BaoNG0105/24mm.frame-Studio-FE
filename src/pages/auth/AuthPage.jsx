import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import AuthForm from '@/features/auth/AuthForm';

export default function AuthPage({ mode }) {
  const { t } = useTranslation();
  const title = t(`auth.${mode}.title`);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | 24mm.frame Studio`;

    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  return <AuthForm key={mode} mode={mode} />;
}
