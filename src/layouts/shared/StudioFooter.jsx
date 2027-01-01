import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { routes, sectionLink } from '@/constants/routes';
import { canAccessDashboard } from '@/features/dashboard/dashboardNavigation';
import { useAuthStore } from '@/stores/authStore';
import StudioBrand from './StudioBrand';

const socialLinks = [
  { name: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/24mmframestudio' },
  { name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/24mm.frame' },
  { name: 'Threads', icon: 'threads', href: 'https://www.threads.com/' },
  { name: 'TikTok', icon: 'tiktok', href: 'https://www.tiktok.com/@24mm.frame' },
];

export default function StudioFooter({ topId = 'top' }) {
  const { t } = useTranslation();
  const role = useAuthStore((state) => state.accessToken ? state.user?.role : undefined);

  return (
    <footer className="studio-footer">
      <div className="studio-container studio-footer-inner">
        <div className="grid shrink-0 justify-items-start gap-3">
          <StudioBrand />
          <ul className="flex flex-wrap items-center gap-2">
            {socialLinks.map(({ name, icon, href }) => (
              <li key={icon}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="inline-grid size-8 place-items-center rounded-full border border-(--studio-line) hover:border-(--studio-accent)"
                >
                  <img
                    src={`https://api.iconify.design/simple-icons/${icon}.svg`}
                    alt=""
                    width="16"
                    height="16"
                    loading="lazy"
                    className="dark:invert"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label={t('footer.navigation')}>
          <ul className="grid gap-x-5 gap-y-2 sm:grid-cols-2">
            <li><Link className="studio-text-link" to={sectionLink('about')}>{t('footer.about')}</Link></li>
            <li><Link className="studio-text-link" to={sectionLink('services')}>{t('footer.services')}</Link></li>
            <li className="text-sm text-(--studio-muted)">{t('footer.terms')}</li>
            <li className="text-sm text-(--studio-muted)">{t('footer.privacy')}</li>
          </ul>
        </nav>
        <small>© {new Date().getFullYear()} 24mm.frame Studio. {t('footer.rights')}</small>
        <div className="flex flex-wrap items-center gap-3">
          {canAccessDashboard(role) && (
            <Link to={routes.dashboard} className="studio-text-link underline-offset-4 hover:underline">
              {t('dashboard.title')}
            </Link>
          )}
          <a className="studio-text-link" href={`#${topId}`}>
            {t('footer.top')} <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
