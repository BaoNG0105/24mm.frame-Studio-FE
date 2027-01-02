import { ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import { dashboardSectionLink, routes } from '@/constants/routes';
import { useAuthStore } from '@/stores/authStore';
import DashboardMonthCalendar from './DashboardMonthCalendar';

const timeZone = 'Asia/Ho_Chi_Minh';
const calendarDateFormat = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });

function DashboardClock() {
  const { t, i18n } = useTranslation();
  const role = useAuthStore((state) => state.user?.role);
  const [phase, setPhase] = useState('greeting');
  const [now, setNow] = useState(() => new Date());
  const [view, setView] = useState(0);
  const panelsRef = useRef(null);
  const isEnglish = i18n.resolvedLanguage === 'en';
  const locale = isEnglish ? 'en-GB' : 'vi-VN';
  const viewLabels = isEnglish ? ['Clock', 'Calendar'] : ['Đồng hồ', 'Lịch'];

  useEffect(() => {
    const fadeDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300;
    const fadeTimer = window.setTimeout(() => setPhase('fading'), 1600);
    const clockTimer = window.setTimeout(() => setPhase('clock'), 1600 + fadeDuration);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(clockTimer);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const date = now.toLocaleDateString(locale, { timeZone, day: 'numeric', month: 'long', year: 'numeric' });
  const dateParts = calendarDateFormat.formatToParts(now);
  const today = ['year', 'month', 'day'].map((type) => dateParts.find((part) => part.type === type).value).join('-');

  function scrollToView(index) {
    const panels = panelsRef.current;
    if (!panels) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    panels.scrollTo({ top: index * panels.clientHeight, behavior });
  }

  function handleScroll(event) {
    const { scrollTop, clientHeight } = event.currentTarget;
    setView(scrollTop >= clientHeight / 2 ? 1 : 0);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] overflow-hidden rounded-2xl bg-linear-to-br from-[#24140d] to-[#702b13] text-white">
      <div className="col-start-2 row-start-1 flex flex-col items-center justify-center pr-1 sm:pr-3" role="group" aria-label={isEnglish ? 'Date and time views' : 'Chế độ xem ngày giờ'}>
        {viewLabels.map((label, index) => (
          <button
            key={index}
            type="button"
            aria-label={label}
            aria-pressed={view === index}
            aria-controls={index === 0 ? 'dashboard-clock-panel' : 'dashboard-calendar-panel'}
            onClick={() => scrollToView(index)}
            className="group grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
          >
            <span aria-hidden="true" className="size-2.5 rounded-full bg-white/35 group-hover:bg-white/70 group-aria-pressed:bg-[#fae4d6]" />
          </button>
        ))}
      </div>
      <div
        ref={panelsRef}
        onScroll={handleScroll}
        className="col-start-1 row-start-1 h-80 snap-y snap-mandatory overflow-x-hidden overflow-y-auto scrollbar-none focus-visible:-outline-offset-4 [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        role="region"
        aria-label={isEnglish ? 'Clock and calendar' : 'Đồng hồ và lịch'}
      >
        <div id="dashboard-clock-panel" className="grid h-full snap-start snap-always place-items-center px-4 text-center">
          {phase === 'clock' ? (
            <time dateTime={now.toISOString()} className="grid gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
              <span className="font-mono text-[clamp(2.5rem,10vw,7rem)] leading-none font-semibold tracking-tight tabular-nums">{time}</span>
              <span className="text-sm font-medium text-[#fae4d6] sm:text-lg">{date}</span>
            </time>
          ) : (
            <p className={`text-2xl font-semibold tracking-tight motion-safe:transition-opacity motion-safe:duration-300 sm:text-5xl ${phase === 'fading' ? 'opacity-0' : 'opacity-100'}`}>
              {isEnglish ? 'Hello' : 'Xin chào'}
              {role ? `, ${t(`profile.roles.${role}`)}` : ''}!👋
            </p>
          )}
        </div>
        <div id="dashboard-calendar-panel" className="grid h-full snap-start snap-always items-center px-4">
          <DashboardMonthCalendar today={today} locale={locale} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { t } = useTranslation();
  const items = useOutletContext();

  return (
    <div className="grid gap-8">
      <DashboardClock />

      <section aria-labelledby="dashboard-quick-links">
        <h2 id="dashboard-quick-links" className="text-xl font-semibold tracking-tight">{t('dashboard.quickLinks')}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {items.map(({ id, icon: Icon }) => (
            <li key={id} className="min-w-0">
              <Link
                to={dashboardSectionLink(id)}
                className="group flex min-h-32 h-full flex-col rounded-xl border border-[#ecd8c9] bg-[#f8eee5] p-3 transition-colors hover:border-[#c23b0b] hover:bg-[#f8e4d6] sm:p-4 dark:border-[#4a3325] dark:bg-[#241a14] dark:hover:border-[#ff986d] dark:hover:bg-[#302016]"
              >
                <span className="mb-3 flex items-start justify-between gap-1">
                  <span className="grid size-9 place-items-center rounded-lg bg-white text-[#ad3309] dark:bg-[#39261c] dark:text-[#ff986d]">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <ArrowUpRight size={16} className="text-(--studio-accent)" aria-hidden="true" />
                </span>
                <span className="font-semibold wrap-anywhere">{t(`dashboard.items.${id}.title`)}</span>
                <span className="mt-1 text-xs leading-relaxed text-(--studio-muted)">{t(`dashboard.items.${id}.description`)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function DashboardSectionPage() {
  const { section } = useParams();
  const { t } = useTranslation();
  const items = useOutletContext();

  if (!items.some(({ id }) => id === section)) {
    return <Navigate to={routes.dashboard} replace />;
  }

  return (
    <section className="rounded-2xl border border-(--studio-line) bg-(--studio-paper) p-6 sm:p-8">
      <h2 className="text-lg font-semibold">{t('dashboard.comingSoon')}</h2>
      <p className="mt-2 text-sm text-(--studio-muted)">{t(`dashboard.items.${section}.description`)}</p>
    </section>
  );
}
