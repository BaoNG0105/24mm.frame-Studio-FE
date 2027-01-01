import { ArrowDown, ArrowRight, Star } from 'lucide-react';
import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import heroSvg from '@/assets/images/hero-effect.svg?raw';
import heroSvgUrl from '@/assets/images/hero-effect.svg';
import { PageLoader } from '@/components/ui/page-loader';
import { projects, studio } from '@/features/portfolio/content';
import { PortfolioGallery } from '@/features/portfolio/PortfolioGallery';
import { ServicesSection } from './ServicesPage';
import { TeamSection } from './TeamPage';

const sampleReviews = [
  { id: 'portfolio', name: 'Nguyễn Minh Ngọc', rating: 5 },
  { id: 'mobile', name: 'Phạm Gia Bảo', rating: 4 },
  { id: 'language', name: 'Trần Khánh Linh', rating: 5 },
];

const HeroEffect = lazy(() => import('@/features/portfolio/HeroEffectCanvas'));
const HERO_EFFECT_TIMEOUT_MS = 20000;

class HeroEffectBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Hero() {
  const { i18n } = useTranslation();
  const heroRef = useRef(null);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);
  const [geometryReady, setGeometryReady] = useState(false);
  const [showFallback, setShowFallback] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const effectReady = canvasReady && geometryReady;
  const backgroundReady = showFallback || effectReady;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || showFallback || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setIsHeroVisible(entry.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [showFallback]);

  useEffect(() => {
    if (showFallback || effectReady || !isHeroVisible) return undefined;

    const timeout = window.setTimeout(() => setShowFallback(true), HERO_EFFECT_TIMEOUT_MS);
    return () => window.clearTimeout(timeout);
  }, [effectReady, isHeroVisible, showFallback]);

  const showStaticHero = () => setShowFallback(true);

  return (
    <section ref={heroRef} className="studio-hero" aria-labelledby="studio-hero-title" data-image-settled={backgroundReady || undefined}>
      {showFallback && (
        <img
          className="studio-hero-image"
          src={heroSvgUrl}
          alt=""
          style={{ objectFit: 'contain', objectPosition: 'center', padding: 'clamp(2rem, 10vw, 9rem)' }}
        />
      )}
      {!backgroundReady && (
        <PageLoader
          className="pointer-events-none absolute inset-0 z-10 [&>span:last-child]:text-[#f3e2d4]"
          label={i18n.resolvedLanguage === 'en' ? 'Loading 3D effect…' : 'Đang tải hiệu ứng 3D…'}
        />
      )}
      {!showFallback && (
        <div
          className="studio-hero-image studio-hero-effect"
          aria-hidden="true"
          style={{
            opacity: effectReady ? undefined : 0,
            pointerEvents: effectReady ? undefined : 'none',
          }}
        >
          <HeroEffectBoundary onFailure={showStaticHero}>
            <Suspense fallback={null}>
              <HeroEffect
                active={isHeroVisible}
                svg={heroSvg}
                smoothness={0.15}
                color="#f97316"
                animate="spinFloat"
                cursorOrbit
                draggable={false}
                resetOnIdle
                ambientIntensity={0.5}
                shadow={false}
                intro="none"
                onReady={() => setCanvasReady(true)}
                onLoadingChange={(loading, progress) => setGeometryReady(!loading && progress === 100)}
              />
            </Suspense>
          </HeroEffectBoundary>
        </div>
      )}
      <div className="studio-container studio-hero-inner">
        <h1 id="studio-hero-title" className="sr-only">24mm.frame Studio</h1>
        <div className="studio-hero-bottom">
          <a href="#about" className="studio-hero-scroll studio-mono"><ArrowDown size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

function About() {
  const { t } = useTranslation();

  return (
    <section className="studio-about" id="about" aria-labelledby="studio-about-title">
      <div className="studio-container studio-about-inner">
        <div className="studio-about-copy">
          <p className="studio-eyebrow">{t('about.label')}</p>
          <h2 id="studio-about-title" className="studio-display">{t('about.title')} <em className="block">{t('about.emphasis')}</em></h2>
          <p className="studio-description whitespace-pre-line">{t('about.description')}</p>
        </div>
        <figure className="studio-about-image">
          <img src={studio.about} alt={t('about.caption')} loading="lazy" />
        </figure>
      </div>
    </section>
  );
}

function Work() {
  const { t } = useTranslation();

  return (
    <section className="studio-work" id="work" aria-labelledby="studio-work-title">
      <div className="studio-container">
        <PortfolioGallery projects={projects}>
          <div>
            <p className="studio-eyebrow">{t('work.label')}</p>
            <h2 id="studio-work-title" className="studio-display">{t('work.title')} <em>{t('work.emphasis')}</em></h2>
            <p className="studio-description">{t('work.description')}</p>
          </div>
        </PortfolioGallery>
      </div>
    </section>
  );
}

function Reviews() {
  const { t } = useTranslation();
  const cards = sampleReviews.map(({ id, name, rating }) => (
    <li key={id}>
      <figure className="flex h-full flex-col gap-4 rounded-xl border border-(--studio-line) bg-(--studio-warm) p-6">
        <div className="flex gap-1 text-(--studio-accent)" role="img" aria-label={t('reviews.rating', { rating })}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star key={star} size={16} aria-hidden="true" className={star <= rating ? 'fill-current' : 'opacity-40'} />
          ))}
        </div>
        <blockquote className="leading-relaxed">{t(`reviews.quotes.${id}`)}</blockquote>
        <figcaption className="mt-auto pt-2 text-sm font-semibold">{name}</figcaption>
      </figure>
    </li>
  ));

  return (
    <section id="reviews" className="py-[clamp(62px,8vw,116px)]" aria-labelledby="studio-reviews-title">
      <div className="studio-container">
        <p className="studio-eyebrow">{t('reviews.sampleLabel')}</p>
        <h2 id="studio-reviews-title" className="studio-display">{t('reviews.title')} <em>{t('reviews.emphasis')}</em></h2>
        <p className="studio-description">{t('reviews.description')}</p>
        <div className="studio-reviews-strip">
          <div className="studio-reviews-track">
            <ul className="studio-reviews-list">{cards}</ul>
            <ul className="studio-reviews-list" aria-hidden="true">{cards}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { t } = useTranslation();

  return (
    <section className="studio-contact" id="contact" aria-labelledby="studio-contact-title">
      <div className="studio-container studio-contact-inner">
        <div>
          <p className="studio-eyebrow">{t('contact.label')}</p>
          <h2 id="studio-contact-title" className="studio-display">{t('contact.title')} <em>{t('contact.emphasis')}</em></h2>
          <p className="studio-description">{t('contact.description')}</p>
        </div>
        <a className="studio-button studio-button-paper" href={`mailto:${studio.email}`}>{t('contact.action')} <ArrowRight size={18} aria-hidden="true" /></a>
      </div>
    </section>
  );
}

export default function HomePage() {
  return <><Hero /><About /><ServicesSection /><Work /><TeamSection /><Reviews /><Contact /></>;
}
