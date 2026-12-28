import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import teamCover from '@/assets/images/members.jpg';
import { memberLink } from '@/constants/routes';
import { members } from '@/features/portfolio/content';

function MemberGrid({ marquee = false }) {
  const { t } = useTranslation();

  return (
    <div
      className={marquee ? 'studio-team-marquee' : 'studio-team-grid'}
      style={marquee ? { '--member-count': members.length } : undefined}
    >
      {members.map((member, index) => (
        <Link
          className="studio-member-card"
          key={member.id}
          to={memberLink(member.id)}
          aria-label={t('team.view', { name: member.name })}
          style={marquee ? { '--member-index': index } : undefined}
        >
          <span className="studio-member-image"><img src={member.image} alt="" loading="lazy" /></span>
          <span className="studio-member-caption">
            <span>
              <strong>{member.name}</strong>
              <span className="studio-mono">{t(`team.people.${member.id}.role`)}</span>
            </span>
            <ArrowUpRight size={20} aria-hidden="true" />
          </span>
        </Link>
      ))}
    </div>
  );
}

export function TeamSection() {
  const { t } = useTranslation();

  return (
    <section className="studio-team" id="team" aria-labelledby="studio-team-title">
      <div className="studio-container">
        <p className="studio-eyebrow">{t('team.label')}</p>
        <h2 id="studio-team-title" className="studio-display">{t('team.title')} <em>{t('team.emphasis')}</em></h2>
        <p className="studio-description">{t('team.description')}</p>
        <MemberGrid marquee />
      </div>
    </section>
  );
}

export default function TeamPage() {
  const { t } = useTranslation();

  return (
    <section id="team" className="bg-(--studio-warm)" aria-labelledby="studio-team-title">
      <div className="relative isolate grid min-h-[clamp(210px,26vw,360px)] place-items-center overflow-hidden bg-[#141210] px-6 py-10 text-center text-white">
        <img
          src={teamCover}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_28%]"
        />
        <div className="absolute inset-0 -z-10 bg-black/60" aria-hidden="true" />
        <h1 id="studio-team-title" className="studio-display">{t('nav.team')}</h1>
      </div>
      <div className="studio-container pt-4 pb-[clamp(62px,8vw,116px)]">
        <MemberGrid />
      </div>
    </section>
  );
}
