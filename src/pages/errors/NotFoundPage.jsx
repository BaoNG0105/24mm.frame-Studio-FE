import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import notFoundBackground from '@/assets/images/404.png';
import { routes } from '@/constants/routes';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="not-found-title"
      className="flex min-h-[calc(100dvh-74px)] flex-col items-center justify-end gap-3 bg-[#fcf6f3] bg-cover bg-center bg-no-repeat px-4 pb-[clamp(1.5rem,6dvh,4rem)] text-center max-[690px]:min-h-[calc(100dvh-62px)]"
      style={{ backgroundImage: `url(${notFoundBackground})` }}
    >
      <h1 id="not-found-title" className="rounded-md bg-[#fcf6f3]/95 px-4 py-2 text-xl font-semibold text-[#141210] landscape:sr-only">
        404 · {t('notFound.title')}
      </h1>
      <Link
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#141210] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#a9310a]"
        to={routes.home}
      >
        <ArrowLeft size={17} aria-hidden="true" />
        {t('notFound.home')}
      </Link>
    </section>
  );
}
