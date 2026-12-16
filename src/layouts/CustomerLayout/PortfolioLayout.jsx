import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { routes } from '@/constants/routes';
import StudioFooter from '@/layouts/shared/StudioFooter';
import StudioHeader from '@/layouts/shared/StudioHeader';

export default function PortfolioLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();

  return (
    <div className="studio-site" id="top">
      <a className="studio-skip" href="#studio-main">{t('skip')}</a>
      <StudioHeader overlayOnTop={pathname === routes.home} />
      <main id="studio-main" tabIndex={-1}><Outlet /></main>
      <StudioFooter />
    </div>
  );
}
