import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import { dashboardSectionLink, routes } from '@/constants/routes';
import { useAuthStore } from '@/stores/authStore';

function DashboardClock() {
  const { t, i18n } = useTranslation();
  const role = useAuthStore((state) => state.user?.role);
  const [phase, setPhase] = useState('greeting');
  const [now, setNow] = useState(() => new Date());
  const locale = i18n.resolvedLanguage === 'en' ? 'en-GB' : 'vi-VN';
  const timeZone = 'Asia/Ho_Chi_Minh';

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

  return (
    <div className="grid min-h-52 place-items-center rounded-2xl bg-linear-to-br from-[#24140d] to-[#702b13] px-4 py-6 text-center text-white sm:min-h-64">
      {phase === 'clock' ? (
        <time dateTime={now.toISOString()} className="grid gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300">
          <span className="font-mono text-[clamp(2.5rem,10vw,7rem)] leading-none font-semibold tracking-tight tabular-nums">{time}</span>
          <span className="text-sm font-medium text-[#fae4d6] sm:text-lg">{date}</span>
        </time>
      ) : (
        <p className={`text-2xl font-semibold tracking-tight motion-safe:transition-opacity motion-safe:duration-300 sm:text-5xl ${phase === 'fading' ? 'opacity-0' : 'opacity-100'}`}>
          {locale === 'en-GB' ? 'Hello' : 'Xin chào'}
          {role ? `, ${t(`profile.roles.${role}`)}` : ''}!👋
        </p>
      )}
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
