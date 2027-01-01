import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Grid3X3, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogClose, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PageLoader } from '@/components/ui/page-loader';
import { routes } from '@/constants/routes';
import { getStaffProfile } from '@/features/dashboard/staffProfileApi';
import { members, projects } from '@/features/portfolio/content';
import { PortfolioGallery } from '@/features/portfolio/PortfolioGallery';
import NotFoundPage from '@/pages/errors/NotFoundPage';

const staffIdPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const staffSocialLinks = [
  { name: 'Facebook', icon: 'facebook', field: 'facebookUrl' },
  { name: 'Instagram', icon: 'instagram', field: 'instagramUrl' },
  { name: 'TikTok', icon: 'tiktok', field: 'tiktokUrl' },
];

export default function MemberPage() {
  const { memberId } = useParams();
  const { t, i18n } = useTranslation();
  const sample = members.find(({ id }) => id === memberId);
  const isStaffId = staffIdPattern.test(memberId);
  const { data: staff, error, isPending, isFetching, refetch } = useQuery({
    queryKey: ['public-staff', memberId],
    queryFn: ({ signal }) => getStaffProfile(memberId, { signal }),
    enabled: isStaffId,
    retry: (failureCount, requestError) => requestError?.response?.status !== 404 && failureCount < 1,
  });

  if (isStaffId && isPending) return <PageLoader label={t('profile.loading')} />;

  if (isStaffId && !staff && error && error.response?.status !== 404) {
    return (
      <div className="studio-container py-12">
        <p role="alert">{t('staffProfile.loadError')}</p>
        <button type="button" className="studio-text-link mt-3" disabled={isFetching} onClick={() => refetch()}>
          {t('profile.retry')}
        </button>
      </div>
    );
  }

  if (!sample && !staff) return <NotFoundPage />;

  const name = sample?.name ?? staff.fullName;
  const image = sample?.image ?? staff?.avatarUrl;
  const role = sample ? t(`team.people.${sample.id}.role`) : staff.jobTitle;
  const bio = sample ? t(`team.people.${sample.id}.bio`) : staff.bio;
  const socialLinks = staffSocialLinks
    .map(({ name, icon, field }) => ({ name, icon, href: staff?.[field]?.trim() }))
    .filter(({ href }) => href && /^https?:\/\/\S+$/i.test(href) && URL.canParse(href));

  return (
    <div className="studio-profile">
      <section className="studio-profile-intro" aria-labelledby="studio-profile-name">
        <div className="studio-container">
          <Link className="studio-text-link" to={routes.team}><ArrowLeft size={16} aria-hidden="true" /> {t('team.back')}</Link>
          <div className="studio-profile-info">
            {staff && image ? (
              <Dialog>
                <DialogTrigger className="studio-profile-image cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--studio-accent)" aria-label={i18n.resolvedLanguage === 'en' ? `Enlarge ${name}’s profile photo` : `Phóng to ảnh đại diện của ${name}`}>
                  <img src={image} alt="" className="size-full object-cover" />
                </DialogTrigger>
                <DialogPortal>
                  <DialogOverlay className="bg-black/45 supports-backdrop-filter:backdrop-blur-md motion-reduce:animate-none" />
                  <DialogPrimitive.Popup className="fixed top-1/2 left-1/2 z-50 w-[min(78vw,65dvh,420px)] -translate-x-1/2 -translate-y-1/2 rounded-full duration-200 motion-safe:data-open:animate-in motion-safe:data-open:fade-in-0 motion-safe:data-open:zoom-in-90 motion-safe:data-closed:animate-out motion-safe:data-closed:fade-out-0 motion-safe:data-closed:zoom-out-90">
                    <DialogTitle className="sr-only">{name}</DialogTitle>
                    <img src={image} alt={name} className="aspect-square w-full rounded-full bg-(--studio-warm) object-cover" />
                    <DialogClose className="absolute top-0 right-0 grid size-10 place-items-center rounded-full bg-black/75 text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" aria-label={t('close')}>
                      <X size={20} aria-hidden="true" />
                    </DialogClose>
                  </DialogPrimitive.Popup>
                </DialogPortal>
              </Dialog>
            ) : image ? (
              <img src={image} alt="" className="studio-profile-image" />
            ) : (
              <span aria-hidden="true" className="studio-profile-image grid place-items-center bg-(--studio-paper) text-4xl text-(--studio-accent)">
                {Array.from(name?.trim() || '?')[0].toUpperCase()}
              </span>
            )}
            <div>
              {role && <p className="studio-eyebrow">{role}</p>}
              <h1 className="studio-display" id="studio-profile-name">{name}</h1>
              {socialLinks.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {socialLinks.map(({ name: platform, icon, href }) => (
                    <li key={icon}>
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={platform} className="inline-grid size-9 place-items-center rounded-full border border-(--studio-line) hover:border-(--studio-accent)">
                        <img src={`https://api.iconify.design/simple-icons/${icon}.svg`} alt="" width="16" height="16" loading="lazy" className="dark:invert" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {bio && <p className="studio-description whitespace-pre-line">{bio}</p>}
            </div>
          </div>
        </div>
      </section>
      {sample && (
        <section className="studio-container studio-profile-work" aria-labelledby="studio-profile-work">
          <PortfolioGallery key={sample.id} projects={sample.work.map((id) => projects.find((project) => project.id === id))}>
            <h2 id="studio-profile-work"><Grid3X3 size={20} aria-hidden="true" /> {t('team.album')}</h2>
          </PortfolioGallery>
        </section>
      )}
    </div>
  );
}
