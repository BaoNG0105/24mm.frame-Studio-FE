import { ArrowLeft, Grid3X3 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { routes } from '@/constants/routes';
import { members, projects } from '@/features/portfolio/content';
import { PortfolioGallery } from '@/features/portfolio/PortfolioGallery';
import NotFoundPage from '@/pages/errors/NotFoundPage';

export default function MemberPage() {
  const { memberId } = useParams();
  const { t } = useTranslation();
  const member = members.find(({ id }) => id === memberId);

  if (!member) return <NotFoundPage />;

  return (
    <div className="studio-profile">
      <section className="studio-profile-intro" aria-labelledby="studio-profile-name">
        <div className="studio-container">
          <Link className="studio-text-link" to={routes.team}><ArrowLeft size={16} aria-hidden="true" /> {t('team.back')}</Link>
          <div className="studio-profile-info">
            <img src={member.image} alt="" className="studio-profile-image" />
            <div>
              <p className="studio-eyebrow">{t(`team.people.${member.id}.role`)}</p>
              <h1 className="studio-display" id="studio-profile-name">{member.name}</h1>
              <p className="studio-description">{t(`team.people.${member.id}.bio`)}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="studio-container studio-profile-work" aria-labelledby="studio-profile-work">
        <PortfolioGallery key={member.id} projects={member.work.map((id) => projects.find((project) => project.id === id))}>
          <h2 id="studio-profile-work"><Grid3X3 size={20} aria-hidden="true" /> {t('team.album')}</h2>
        </PortfolioGallery>
      </section>
    </div>
  );
}
