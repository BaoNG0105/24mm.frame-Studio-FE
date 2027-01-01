import { ArrowLeft, LayoutDashboard, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, UserRound, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, NavLink, Outlet, useMatch, useNavigate } from 'react-router-dom';
import studioIcon from '@/assets/logos/icon.png';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { dashboardSectionLink, routes } from '@/constants/routes';
import { canAccessDashboard, dashboardItems } from '@/features/dashboard/dashboardNavigation';
import { useAuthStore } from '@/stores/authStore';
import { useThemeStore } from '@/stores/themeStore';

const headerButtonClass = 'grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-white hover:bg-white/15 focus-visible:outline-white sm:size-10';
const servicesPath = dashboardSectionLink('services');

function DashboardNav({ items, collapsed = false, onNavigate }) {
  const { t } = useTranslation();
  const sidebarItems = [{ id: null, icon: LayoutDashboard }, ...items];

  return (
    <nav aria-label={t('dashboard.navigation')} className="grid gap-1">
      {sidebarItems.map(({ id, icon: Icon }) => {
        const title = id ? t(`dashboard.items.${id}.title`) : t('dashboard.title');

        return (
          <NavLink
            key={id ?? 'overview'}
            to={id ? dashboardSectionLink(id) : routes.dashboard}
            end={!id}
            title={collapsed ? title : undefined}
            onClick={onNavigate}
            className={`flex min-h-11 items-center gap-3 rounded-lg text-sm font-medium text-[#663523] hover:bg-[#f3d9c8] aria-[current=page]:bg-[#f6d8c4] aria-[current=page]:text-[#942d08] dark:text-[#eed5c6] dark:hover:bg-[#3a271c] dark:aria-[current=page]:bg-[#4a2c1c] dark:aria-[current=page]:text-[#ffb28b] ${collapsed ? 'justify-center' : 'px-3'}`}
          >
            <Icon size={18} className="shrink-0" aria-hidden="true" />
            <span className={collapsed ? 'sr-only' : undefined}>{title}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function DashboardLayout() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const sectionMatch = useMatch({ path: routes.dashboardSection, end: false });
  const serviceDetailMatch = useMatch(`${servicesPath}/:serviceId`);
  const user = useAuthStore((state) => state.accessToken ? state.user : null);
  const logout = useAuthStore((state) => state.logout);
  const { theme, toggleTheme } = useThemeStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)');
    const closeOnDesktop = ({ matches }) => {
      if (matches) setMobileOpen(false);
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  if (!user) return <Navigate to={routes.login} replace />;
  if (!canAccessDashboard(user.role)) return <Navigate to={routes.home} replace />;

  const visibleItems = dashboardItems.filter(({ id }) => {
    if (id === 'services') return user.role === 'ADMIN';
    if (id === 'my-profile') return user.role === 'STAFF';
    return true;
  });
  const selected = visibleItems.find(({ id }) => id === sectionMatch?.params.section);
  const title = selected ? t(`dashboard.items.${selected.id}.title`) : t('dashboard.title');
  const backPath = serviceDetailMatch ? servicesPath : selected ? routes.dashboard : routes.home;
  const backLabel = serviceDetailMatch ? 'adminServices.back' : selected ? 'dashboard.backToOverview' : 'notFound.home';
  const language = i18n.resolvedLanguage === 'en' ? 'en' : 'vi';
  const nextLanguage = language === 'en' ? 'vi' : 'en';
  const languageLabel = nextLanguage === 'en' ? 'English' : 'Tiếng Việt';
  const ThemeIcon = theme === 'dark' ? Sun : Moon;
  const themeLabel = t(theme === 'dark' ? 'theme.light' : 'theme.dark');
  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const sidebarLabel = t(collapsed ? 'dashboard.expandSidebar' : 'dashboard.collapseSidebar');
  const accountName = user.fullName?.trim() || user.email?.trim() || '';
  const initial = Array.from(accountName.toLocaleUpperCase(language))[0] || '?';

  function handleLogout() {
    logout();
    navigate(routes.login, { replace: true });
  }

  return (
    <div className="studio-site flex min-h-dvh flex-col">
      <a className="studio-skip" href="#dashboard-main">{t('skip')}</a>
      <header className="sticky top-0 z-20 flex min-h-16 items-center gap-2 border-b border-black/10 bg-[#a8310b] px-3 text-white sm:gap-3 sm:px-6 dark:bg-[#7b280f]">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger className={`${headerButtonClass} lg:hidden`} aria-label={t('menu')}>
            <Menu size={19} aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="left" showCloseButton={false} className="gap-5 overflow-y-auto bg-[#fff8f1] p-4 text-[#141210] dark:bg-[#1d1510] dark:text-[#faf2e8]">
            <div className="flex items-center justify-between gap-2">
              <SheetTitle className="text-lg font-semibold">{t('dashboard.navigation')}</SheetTitle>
              <SheetClose className="grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-black/10 dark:hover:bg-white/10" aria-label={t('close')}>
                <X size={18} aria-hidden="true" />
              </SheetClose>
            </div>
            <DashboardNav items={visibleItems} onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
        <button
          type="button"
          className={`${headerButtonClass} hidden lg:grid`}
          aria-controls="dashboard-sidebar"
          aria-expanded={!collapsed}
          aria-label={sidebarLabel}
          title={sidebarLabel}
          onClick={() => setCollapsed((value) => !value)}
        >
          <SidebarIcon size={19} aria-hidden="true" />
        </button>
        <Link
          to={backPath}
          className={headerButtonClass}
          aria-label={t(backLabel)}
          title={t(backLabel)}
        >
          <ArrowLeft size={19} aria-hidden="true" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-lg">{title}</h1>
        <button type="button" className={headerButtonClass} aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
          <ThemeIcon size={18} aria-hidden="true" />
        </button>
        <button type="button" className={`${headerButtonClass} text-xs font-semibold`} lang={nextLanguage} aria-label={languageLabel} title={languageLabel} onClick={() => i18n.changeLanguage(nextLanguage)}>
          {language.toUpperCase()}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger
            className="relative grid size-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full bg-[#ffeadc] font-semibold text-[#87280a] focus-visible:outline-white sm:size-10"
            aria-label={t('auth.accountMenu')}
            title={accountName || t('auth.accountMenu')}
          >
            {initial}
            {user.avatarUrl && (
              <img key={user.avatarUrl} src={user.avatarUrl} alt="" className="absolute inset-0 size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />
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
      </header>

      <div className="flex flex-1">
        <aside
          id="dashboard-sidebar"
          className={`hidden shrink-0 border-r border-(--studio-line) bg-[#fff8f1] px-3 py-5 motion-safe:transition-[width] lg:block dark:bg-[#1d1510] ${collapsed ? 'w-[4.5rem]' : 'w-60'}`}
        >
          <div className="sticky top-20">
            <Link to={routes.dashboard} className={`mb-5 flex items-center gap-2 rounded-lg ${collapsed ? 'justify-center' : 'px-2'}`}>
              <img src={studioIcon} alt="" width="30" height="30" className="size-[30px] shrink-0 rounded-md object-contain" />
              <span className={collapsed ? 'sr-only' : 'truncate text-sm font-semibold'}>24mm.frame Studio</span>
            </Link>
            <DashboardNav items={visibleItems} collapsed={collapsed} />
          </div>
        </aside>
        <main id="dashboard-main" tabIndex={-1} className="min-w-0 flex-1 bg-(--studio-warm)">
          <div className="mx-auto max-w-[92rem] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <Outlet context={visibleItems} />
          </div>
        </main>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-[#391a10] px-4 py-4 text-xs text-[#fae4d6] sm:px-6">
        <span>© {new Date().getFullYear()} 24mm.frame Studio</span>
        <Link to={routes.home} className="font-medium underline-offset-4 hover:underline">{t('dashboard.studioWebsite')}</Link>
      </footer>
    </div>
  );
}
