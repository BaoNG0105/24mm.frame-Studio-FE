import { useId, useRef, useState, useSyncExternalStore } from 'react';
import { LogIn, LogOut, Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { routes, sectionLink } from '@/constants/routes';
import { useAuthStore } from '@/stores/authStore';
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
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.accessToken ? state.user : null);
  const logout = useAuthStore((state) => state.logout);
  const { theme, toggleTheme } = useThemeStore();
  const language = i18n.resolvedLanguage === 'en' ? 'en' : 'vi';
  const nextLanguage = language === 'vi' ? 'en' : 'vi';
  const ThemeIcon = theme === 'light' ? Moon : Sun;
  const themeLabel = t(theme === 'light' ? 'theme.dark' : 'theme.light');
  const loginLabel = t('auth.login.title');
  const accountName = user?.fullName?.trim() || user?.email?.trim() || '';
  const accountInitial = Array.from(accountName.toLocaleUpperCase(language))[0] || '?';
  const closeMenu = () => setMenuOpen(false);

  function handleLogout() {
    closeMenu();
    logout();
    navigate(routes.login, { replace: true });
  }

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
          {user ? (
            <DropdownMenu onOpenChange={(open) => { if (open) closeMenu(); }}>
              <DropdownMenuTrigger
                className="relative inline-grid size-8 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full bg-[#c23b0b] font-semibold text-white hover:bg-[#a9310a] min-[691px]:size-10"
                aria-label={t('auth.accountMenu')}
                title={accountName || t('auth.accountMenu')}
              >
                {accountInitial}
                {user.avatarUrl && (
                  <img
                    key={user.avatarUrl}
                    src={user.avatarUrl}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                    onError={(event) => { event.currentTarget.hidden = true; }}
                  />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="min-w-40">
                <DropdownMenuItem render={<Link to={routes.profile} />}>
                  <UserRound size={16} aria-hidden="true" /> {t('auth.profile')}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <LogOut size={16} aria-hidden="true" /> {t('auth.logout')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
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
          )}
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
