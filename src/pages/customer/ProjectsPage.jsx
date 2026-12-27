import { useTranslation } from 'react-i18next';
import projectsCover from '@/assets/images/projects.jpg';
import { projects } from '@/features/portfolio/content';
import { PortfolioGallery } from '@/features/portfolio/PortfolioGallery';

export default function ProjectsPage() {
  const { t } = useTranslation();

  return (
    <section id="work" className="bg-(--studio-warm)" aria-labelledby="studio-projects-title">
      <div className="relative isolate grid min-h-[clamp(210px,26vw,360px)] place-items-center overflow-hidden bg-[#141210] px-6 py-10 text-center text-white">
        <img
          src={projectsCover}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-black/60" aria-hidden="true" />
        <h1 id="studio-projects-title" className="studio-display">{t('nav.work')}</h1>
      </div>
      <div className="studio-container pt-8 pb-[clamp(62px,8vw,116px)]">
        <PortfolioGallery projects={projects} />
      </div>
    </section>
  );
}
