import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { routes } from '@/constants/routes';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="studio-container studio-not-found">
      <p className="studio-eyebrow">404</p>
      <h1 className="studio-display">{t('notFound.title')}</h1>
      <Link className="studio-text-link" to={routes.home}><ArrowLeft size={17} aria-hidden="true" /> {t('notFound.home')}</Link>
    </div>
  );
}
