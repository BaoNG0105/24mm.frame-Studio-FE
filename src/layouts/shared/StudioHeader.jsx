import { useId, useRef, useState, useSyncExternalStore } from 'react';
import { LogIn, Menu, Moon, Sun, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { routes, sectionLink } from '@/constants/routes';
import { useThemeStore } from '@/stores/themeStore';
import StudioBrand from './StudioBrand';

const sections = ['about', 'services', 'work', 'team', 'contact'];
const pageRoutes = { services: routes.services, work: routes.projects, team: routes.team };
const flagBaseUrl = 'https://cdn.jsdelivr.net/npm/flag-icons@7.5.0/flags/4x3';
const languages = {
  vi: { flag: 'vn', label: 'Tiếng Việt' },
  en: { flag: 'gb', label: 'English' },
};

function subscribeToScroll(listener) {
  window.addEventListener('scroll', listener, { passive: true });
  return () => window.removeEventListener('scroll', listener);
}

function getIsAtTop() {
  return window.scrollY <= 0;
}

export default function StudioHeader({ overlayOnTop = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const menuToggleRef = useRef(null);
  const isAtTop = useSyncExternalStore(subscribeToScroll, getIsAtTop, () => true);
  const { t, i18n } = useTranslation();
  const { pathname, hash } = useLocation();
  const { theme, toggleTheme } = useThemeStore();
  const language = i18n.resolvedLanguage === 'en' ? 'en' : 'vi';
  const nextLanguage = language === 'vi' ? 'en' : 'vi';
  const ThemeIcon = theme === 'light' ? Moon : Sun;
  const themeLabel = t(theme === 'light' ? 'theme.dark' : 'theme.light');
  const loginLabel = t('auth.login.title');
  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className="studio-header"
      data-overlay-home={overlayOnTop || undefined}
      data-overlay={overlayOnTop && isAtTop ? true : undefined}
    >
      <div className="studio-container studio-header-inner">
        <StudioBrand onClick={closeMenu} />
        <nav
          id={menuId}
          className={`studio-nav${menuOpen ? ' is-open' : ''}`}
          aria-label={t('nav.home')}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && menuOpen) {
              closeMenu();
              menuToggleRef.current?.focus();
            }
          }}
        >
          {sections.map((section) => {
            const pageRoute = pageRoutes[section];
            const isCurrent = pageRoute
              ? pathname === pageRoute
              : pathname === routes.home && hash === `#${section}`;
            const currentType = pageRoute ? 'page' : 'location';

            return (
              <Link
                key={section}
                to={pageRoute ?? sectionLink(section)}
                aria-current={isCurrent ? currentType : undefined}
                onClick={closeMenu}
              >
                {t(`nav.${section}`)}
              </Link>
            );
          })}
        </nav>
        <div className="studio-header-actions">
          <div className="studio-languages">
            <button
              type="button"
              className="grid place-items-center rounded-sm"
              lang={nextLanguage}
              aria-label={languages[nextLanguage].label}
              title={languages[nextLanguage].label}
              onClick={() => i18n.changeLanguage(nextLanguage)}
            >
              <img
                src={`${flagBaseUrl}/${languages[language].flag}.svg`}
                alt=""
                width="24"
                height="18"
                className="rounded-xs shadow-sm"
              />
            </button>
          </div>
          <button type="button" className="studio-icon studio-theme" aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
            <ThemeIcon size={17} aria-hidden="true" />
          </button>
          <Link
            className="inline-flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-[#c23b0b] text-sm font-semibold whitespace-nowrap text-white hover:bg-[#a9310a] min-[691px]:h-10 min-[691px]:min-w-10 lg:gap-2 lg:px-4"
            to={routes.login}
            aria-label={loginLabel}
            title={loginLabel}
            onClick={closeMenu}
          >
            <LogIn size={17} aria-hidden="true" />
            <span className="hidden lg:inline">{loginLabel}</span>
          </Link>
          <button
            ref={menuToggleRef}
            type="button"
            className="studio-icon studio-menu-toggle"
            aria-label={t(menuOpen ? 'closeMenu' : 'menu')}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
