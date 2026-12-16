import { useState } from 'react';
import { ArrowUpRight, Camera, Play, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';

export function MediaDialog({ item, className, triggerLabel, children }) {
  const { t } = useTranslation();

  return (
    <Dialog>
      <DialogTrigger className={className} aria-label={triggerLabel}>
        {children}
      </DialogTrigger>
      <DialogContent className="studio-dialog" showCloseButton={false}>
        <div className="studio-dialog-heading">
          <DialogTitle className="studio-dialog-title">{item.title}</DialogTitle>
          <DialogClose className="studio-icon" aria-label={t('close')}><X size={20} aria-hidden="true" /></DialogClose>
        </div>
        {item.video ? (
          <video className="studio-dialog-video" src={item.video} poster={item.image} controls autoPlay muted playsInline aria-label={item.title}>
            {t('videoError')}
          </video>
        ) : (
          <div className="studio-dialog-images">
            {[item.image, ...(item.photos ?? [])].map((photo, index) => (
              <img key={photo} src={photo} alt={`${item.title} — ${index + 1}`} loading={index ? 'lazy' : 'eager'} />
            ))}
          </div>
        )}
        <DialogDescription className="studio-dialog-description">{item.description}</DialogDescription>
      </DialogContent>
    </Dialog>
  );
}

function ProjectCard({ project }) {
  const { t } = useTranslation();
  const title = t(`work.media.${project.id}.title`);
  const description = t(`work.media.${project.id}.description`);
  const icon = project.type === 'video' ? <Play size={15} fill="currentColor" /> : <Camera size={16} />;

  return (
    <MediaDialog item={{ ...project, title, description }} className="studio-project" triggerLabel={t('work.view', { title })}>
      <span className="studio-project-image">
        <img src={project.image} alt="" loading="lazy" />
        <span className="studio-media-icon" aria-hidden="true">{icon}</span>
      </span>
      <span className="studio-project-caption">
        <span><span className="studio-mono">{t(`work.types.${project.type}`)}</span><strong>{title}</strong></span>
        <ArrowUpRight size={19} aria-hidden="true" />
      </span>
    </MediaDialog>
  );
}

export function PortfolioGallery({ projects, children }) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('all');
  const visible = filter === 'all' ? projects : projects.filter(({ type }) => type === filter);

  return (
    <>
      <div className="studio-section-heading">
        {children}
        <div className="studio-filters" aria-label={t('work.label')} role="group">
          {['all', 'photo', 'video'].filter((type) => type === 'all' || projects.some((project) => project.type === type)).map((type) => (
            <button type="button" key={type} aria-pressed={type === filter} onClick={() => setFilter(type)}>{t(`work.filters.${type}`)}</button>
          ))}
        </div>
      </div>
      <div className="studio-project-grid">
        {visible.map((project) => <ProjectCard key={project.id} project={project} />)}
      </div>
    </>
  );
}
