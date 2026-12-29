import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useOutletContext, useParams } from 'react-router-dom';
import { dashboardSectionLink, routes } from '@/constants/routes';

const bannerImage = `${import.meta.env.BASE_URL}studio/behind-the-scenes.jpg`;

export default function DashboardPage() {
  const { t } = useTranslation();
  const items = useOutletContext();

  return (
    <div className="grid gap-8">
      <section className="relative isolate flex min-h-52 items-end overflow-hidden rounded-2xl bg-[#24140d] px-5 py-6 text-white sm:min-h-64 sm:px-8 sm:py-8" aria-labelledby="dashboard-banner-title">
        <img src={bannerImage} alt="" fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover object-[center_42%]" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#160b06]/95 via-[#28150c]/70 to-[#c23b0b]/20" aria-hidden="true" />
        <div className="max-w-xl">
          <h2 id="dashboard-banner-title" className="text-2xl font-bold tracking-tight sm:text-4xl">{t('dashboard.bannerTitle')}</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#fae4d6] sm:text-base">{t('dashboard.bannerDescription')}</p>
        </div>
      </section>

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
