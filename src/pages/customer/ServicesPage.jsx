import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import servicesCover from '@/assets/images/services.jpg';
import { routes, sectionLink, serviceLink } from '@/constants/routes';
import { services } from '@/features/portfolio/content';
import NotFoundPage from '@/pages/errors/NotFoundPage';

function ServiceCards() {
  const { t } = useTranslation();

  return (
    <ul className="isolate grid auto-cols-[minmax(225px,70%)] grid-flow-col gap-3 overflow-x-auto px-2 pt-5 pb-4 lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible lg:px-0">
      {services.map(({ id, image }) => (
        <li key={id}>
          <Link className="group relative block rounded-lg hover:z-10 focus-visible:z-10" to={serviceLink(id)}>
            <span className="relative isolate flex min-h-[clamp(310px,39vw,520px)] items-end overflow-hidden rounded-lg bg-[#141210] p-4 text-white shadow-md motion-safe:transition-[translate,box-shadow] motion-safe:duration-300 motion-safe:group-hover:-translate-y-3 motion-safe:group-focus-visible:-translate-y-3 group-hover:shadow-xl group-focus-visible:shadow-xl">
              <img src={image} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-safe:transition-[filter] motion-safe:duration-300" />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/95 via-black/30 to-transparent" aria-hidden="true" />
              <span className="flex w-full items-end justify-between gap-2">
                <span className="min-w-0 font-semibold wrap-anywhere xl:text-lg">{t(`services.items.${id}.name`)}</span>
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

export function ServicesSection() {
  const { t } = useTranslation();

  return (
    <section id="services" className="py-[clamp(62px,8vw,116px)]" aria-labelledby="studio-services-title">
      <div className="studio-container">
        <p className="studio-eyebrow">{t('services.label')}</p>
        <h2 id="studio-services-title" className="studio-display">{t('services.title')} <em>{t('services.emphasis')}</em></h2>
        <p className="studio-description">{t('services.description')}</p>
        <ServiceCards />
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
        <ServiceCards />
      </div>
    </section>
  );
}

export function ServiceDetailPage() {
  const { serviceId } = useParams();
  const { t } = useTranslation();
  const service = services.find(({ id }) => id === serviceId);

  if (!service) return <NotFoundPage />;

  return (
    <section className="bg-(--studio-warm) py-[clamp(50px,7vw,100px)]" aria-labelledby="studio-service-title">
      <div className="studio-container">
        <Link className="studio-text-link" to={routes.services}><ArrowLeft size={16} aria-hidden="true" /> {t('services.back')}</Link>
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <h1 id="studio-service-title" className="studio-display">{t(`services.items.${service.id}.name`)}</h1>
            <p className="studio-description">{t(`services.items.${service.id}.description`)}</p>
            <Link className="studio-button mt-6 bg-[#c23b0b] text-white hover:bg-[#a9310a]" to={sectionLink('contact')}>
              {t('services.contact')} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <img src={service.image} alt="" fetchPriority="high" className="aspect-4/3 w-full rounded-lg object-cover" />
        </div>
      </div>
    </section>
  );
}
