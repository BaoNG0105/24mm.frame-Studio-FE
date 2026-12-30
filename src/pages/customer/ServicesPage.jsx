import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import servicesCover from '@/assets/images/services.jpg';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/page-loader';
import { routes, sectionLink, serviceLink } from '@/constants/routes';
import { getPublicService, listPublicServices } from '@/features/portfolio/servicesApi';
import NotFoundPage from '@/pages/errors/NotFoundPage';

const serviceArrowClass = 'absolute top-1/2 z-20 size-11 -translate-y-1/2 rounded-full border-(--studio-line) bg-(--studio-paper) text-(--studio-ink) shadow-md hover:text-(--studio-accent)';

function ServiceCards({ services }) {
  return (
    <ul className="isolate grid auto-cols-[minmax(225px,70%)] grid-flow-col gap-3 overflow-x-auto px-2 pt-5 pb-4 lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible lg:px-0">
      {services.map(({ id, name, imageUrls }) => (
        <li key={id}>
          <Link className="group relative block rounded-lg hover:z-10 focus-visible:z-10" to={serviceLink(id)}>
            <span className="relative isolate flex min-h-[clamp(310px,39vw,520px)] items-end overflow-hidden rounded-lg bg-[#141210] p-4 text-white shadow-md motion-safe:transition-[translate,box-shadow] motion-safe:duration-300 motion-safe:group-hover:-translate-y-3 motion-safe:group-focus-visible:-translate-y-3 group-hover:shadow-xl group-focus-visible:shadow-xl">
              <img src={imageUrls?.[0] || servicesCover} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-safe:transition-[filter] motion-safe:duration-300" />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/95 via-black/30 to-transparent" aria-hidden="true" />
              <span className="flex w-full items-end justify-between gap-2">
                <span className="min-w-0 font-semibold wrap-anywhere xl:text-lg">{name}</span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/60">
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ServiceLoadError({ onRetry }) {
  const { t } = useTranslation();

  return (
    <div className="mt-5 grid justify-items-start gap-3">
      <p role="alert" className="text-sm text-(--studio-accent)">{t('services.loadError')}</p>
      <Button type="button" variant="outline" onClick={onRetry}>{t('profile.retry')}</Button>
    </div>
  );
}

function ServiceCatalog({ featured = false }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const size = featured ? 5 : 20;
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ['public-services', page, size],
    queryFn: ({ signal }) => listPublicServices({ page, size, signal }),
    placeholderData: featured ? keepPreviousData : undefined,
    staleTime: 0,
  });

  if (isPending) return <PageLoader label={t('services.loading')} />;
  if (isError) return <ServiceLoadError onRetry={() => refetch()} />;
  if (!data.content.length) return <p className="mt-5 text-sm text-(--studio-muted)">{t('services.empty')}</p>;

  return (
    <>
      <div className="relative" aria-busy={isPlaceholderData || undefined}>
        <ServiceCards key={data.page.number} services={data.content} />
        {featured && data.page.totalPages > 1 && (
          <>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={`${serviceArrowClass} -left-2 sm:-left-4`}
              aria-label={t('services.previous')}
              disabled={page === 0 || isPlaceholderData}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={`${serviceArrowClass} -right-2 sm:-right-4`}
              aria-label={t('services.next')}
              disabled={page + 1 >= data.page.totalPages || isPlaceholderData}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
      {!featured && data.page.totalPages > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-(--studio-muted)">{t('services.page', { current: page + 1, total: data.page.totalPages })}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>{t('services.previous')}</Button>
            <Button type="button" variant="outline" disabled={page + 1 >= data.page.totalPages} onClick={() => setPage(page + 1)}>{t('services.next')}</Button>
          </div>
        </div>
      )}
    </>
  );
}

export function ServicesSection() {
  const { t } = useTranslation();

  return (
    <section id="services" className="py-[clamp(62px,8vw,116px)]" aria-labelledby="studio-services-title">
      <div className="studio-container">
        <p className="studio-eyebrow">{t('services.label')}</p>
        <h2 id="studio-services-title" className="studio-display">{t('services.title')} <em>{t('services.emphasis')}</em></h2>
        <p className="studio-description">{t('services.description')}</p>
        <ServiceCatalog featured />
      </div>
    </section>
  );
}

export default function ServicesPage() {
  const { t } = useTranslation();

  return (
    <section className="bg-(--studio-warm)" aria-labelledby="studio-services-title">
      <div className="relative isolate grid min-h-[clamp(210px,26vw,360px)] place-items-center overflow-hidden bg-[#141210] px-6 py-10 text-center text-white">
        <img src={servicesCover} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-black/60" aria-hidden="true" />
        <h1 id="studio-services-title" className="studio-display">{t('nav.services')}</h1>
      </div>
      <div className="studio-container pt-8 pb-[clamp(54px,7vw,100px)]">
        <ServiceCatalog />
      </div>
    </section>
  );
}

export function ServiceDetailPage() {
  const { serviceId } = useParams();
  const { t, i18n } = useTranslation();
  const { data: service, error, isPending, isError, refetch } = useQuery({
    queryKey: ['public-service', serviceId],
    queryFn: ({ signal }) => getPublicService(serviceId, { signal }),
    retry: (count, failure) => count < 1 && ![400, 404].includes(failure?.response?.status),
    staleTime: 0,
  });

  if (isPending) return <PageLoader label={t('services.loading')} />;
  if (isError) {
    if ([400, 404].includes(error?.response?.status)) return <NotFoundPage />;
    return <div className="studio-container py-12"><ServiceLoadError onRetry={() => refetch()} /></div>;
  }

  const images = service.imageUrls?.filter(Boolean) ?? [];
  const money = new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'currency', currency: 'VND' });
  const price = service.price == null
    ? t('adminServices.priceOnRequest')
    : t('adminServices.priceFrom', { price: money.format(service.price) });

  return (
    <section className="bg-(--studio-warm) py-[clamp(50px,7vw,100px)]" aria-labelledby="studio-service-title">
      <div className="studio-container">
        <Link className="studio-text-link" to={routes.services}><ArrowLeft size={16} aria-hidden="true" /> {t('services.back')}</Link>
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <h1 id="studio-service-title" className="studio-display">{service.name}</h1>
            {service.description && <p className="studio-description whitespace-pre-line">{service.description}</p>}
            <dl className="mt-6 grid gap-4 border-y border-(--studio-line) py-4 text-sm">
              <div>
                <dt className="text-(--studio-muted)">{t('adminServices.price')}</dt>
                <dd className="mt-1 text-xl font-semibold text-(--studio-accent)">{price}</dd>
              </div>
              {service.note && (
                <div>
                  <dt className="text-(--studio-muted)">{t('adminServices.note')}</dt>
                  <dd className="mt-1 leading-relaxed whitespace-pre-line">{service.note}</dd>
                </div>
              )}
            </dl>
            <Link className="studio-button mt-6 bg-[#c23b0b] text-white hover:bg-[#a9310a]" to={sectionLink('contact')}>
              {t('services.contact')} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-3">
            <img
              src={images[0] || servicesCover}
              alt={images.length ? t('services.imageAlt', { name: service.name, number: 1 }) : ''}
              fetchPriority="high"
              className="aspect-4/3 w-full rounded-lg object-cover"
            />
            {images.length > 1 && (
              <ul className="grid grid-cols-2 gap-3">
                {images.slice(1).map((url, index) => (
                  <li key={`${url}-${index}`}>
                    <img
                      src={url}
                      alt={t('services.imageAlt', { name: service.name, number: index + 2 })}
                      loading="lazy"
                      className="aspect-4/3 w-full rounded-lg object-cover"
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
