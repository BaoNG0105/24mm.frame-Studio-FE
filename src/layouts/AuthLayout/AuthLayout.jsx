import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router-dom';
import { routes } from '@/constants/routes';
import StudioBrand from '@/layouts/shared/StudioBrand';

const studioImage = `${import.meta.env.BASE_URL}studio/behind-the-scenes.jpg`;

export default function AuthLayout() {
  const { t } = useTranslation();

  return (
    <div className="grid min-h-dvh bg-white text-[#141210] lg:grid-cols-[1.08fr_1fr] dark:bg-[#141210] dark:text-[#f3ece1]">
      <div className="relative h-44 bg-[#211b16] sm:h-60 lg:h-auto" aria-hidden="true">
        <img
          src={studioImage}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </div>

      <main className="flex flex-col px-6 pt-6 pb-10 sm:px-10 sm:pt-8 lg:px-12">
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <StudioBrand />
          <Link to={routes.home} className="inline-flex items-center gap-2 text-sm font-medium hover:underline">
            <ArrowLeft size={16} aria-hidden="true" />
            {t('notFound.home')}
          </Link>
        </header>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
