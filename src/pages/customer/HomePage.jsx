import { ArrowDown, ArrowRight, Quote, Star } from 'lucide-react';
import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import heroSvg from '@/assets/images/hero-effect.svg?raw';
import heroSvgUrl from '@/assets/images/hero-effect.svg';
import { PageLoader } from '@/components/ui/page-loader';
import { partners, projects, studio } from '@/features/portfolio/content';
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

function Process() {
  const { t } = useTranslation();
  const steps = t('process.steps', { returnObjects: true });
  const stepsRef = useRef(null);
  const [visibleSteps, setVisibleSteps] = useState([]);
  const canObserveSteps = typeof IntersectionObserver !== 'undefined';

  useEffect(() => {
    const list = stepsRef.current;
    if (!list || !canObserveSteps) return undefined;

    const items = Array.from(list.children);
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter(({ isIntersecting }) => isIntersecting);
      if (!visible.length) return;
      visible.forEach(({ target }) => observer.unobserve(target));
      setVisibleSteps((current) => [...current, ...visible.map(({ target }) => items.indexOf(target))]);
    }, { threshold: 0.2 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [canObserveSteps]);

  return (
    <section id="process" aria-labelledby="studio-process-title" className="isolate bg-[#141210] py-[clamp(62px,8vw,116px)] text-[#faf2e8] [--studio-accent:#ffa479] [--studio-muted:#d6c8bd]">
      <div className="studio-container">
        <div className="text-center">
          <p className="studio-eyebrow justify-center">{t('process.label')}</p>
          <h2 id="studio-process-title" className="studio-display">
            {t('process.title')} <em className="block">{t('process.emphasis')}</em>
          </h2>
          <p className="studio-description mx-auto">{t('process.description')}</p>
        </div>
        <ol ref={stepsRef} role="list" className="mt-10 grid [--process-gap:1.75rem] lg:mt-14 lg:grid-cols-4 lg:gap-(--process-gap)">
          {steps.map(({ title, description }, index) => (
            <li
              key={index}
              style={{ '--process-delay': `${index * 140}ms` }}
              className={`relative grid grid-cols-[3rem_minmax(0,1fr)] items-start gap-4 pb-7 last:pb-0 motion-safe:transition-[opacity,translate] motion-safe:duration-500 motion-safe:ease-out lg:block lg:pb-0 lg:motion-safe:delay-(--process-delay) ${canObserveSteps && !visibleSteps.includes(index) ? 'motion-safe:translate-y-3 motion-safe:opacity-0 lg:motion-safe:-translate-x-4 lg:motion-safe:translate-y-0' : ''}`}
            >
              {index < steps.length - 1 && (
                <span aria-hidden="true" className="absolute top-6 left-6 h-full w-px bg-[#ffa479]/45 lg:h-px lg:w-[calc(100%+var(--process-gap))]" />
              )}
              <span aria-hidden="true" className="relative z-10 grid size-12 place-items-center rounded-full border border-[#ffa479]/60 bg-[#211b16] font-mono text-sm font-semibold text-(--studio-accent) motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:scale-115">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 pt-1 lg:mt-5 lg:pt-0">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-(--studio-muted) sm:text-base">{description}</p>
              </div>
            </li>
          ))}
        </ol>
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

function Partners() {
  const { t } = useTranslation();

  function renderCards(duplicate = false) {
    return partners.map(({ image, href }, index) => (
      <li key={href}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('partners.view', { number: index + 1 })}
          tabIndex={duplicate ? -1 : undefined}
          className="group/partner relative block rounded-xl hover:z-10 focus-visible:z-10"
        >
          <span className="block overflow-hidden rounded-xl border border-(--studio-line) bg-(--studio-paper) group-hover/partner:border-(--studio-accent) group-hover/partner:shadow-xl group-focus-visible/partner:shadow-xl motion-safe:transition-[translate,box-shadow] motion-safe:duration-300 motion-safe:group-hover/partner:-translate-y-3 motion-safe:group-focus-visible/partner:-translate-y-3">
            <img src={image} alt="" loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
          </span>
        </a>
      </li>
    ));
  }

  return (
    <section id="partners" className="bg-(--studio-warm) py-[clamp(62px,8vw,116px)]" aria-labelledby="studio-partners-title">
      <div className="studio-container">
        <p className="studio-eyebrow">{t('partners.label')}</p>
        <h2 id="studio-partners-title" className="studio-display">{t('partners.title')} <em>{t('partners.emphasis')}</em></h2>
        <p className="studio-description">{t('partners.description')}</p>
        <div className="studio-reviews-strip group py-6 has-focus-visible:overflow-x-auto!">
          <div className="studio-reviews-track group-has-focus-visible:animate-none!">
            <ul className="studio-reviews-list">{renderCards()}</ul>
            <ul className="studio-reviews-list group-has-focus-visible:hidden!" aria-hidden="true">{renderCards(true)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Reviews() {
  const { t } = useTranslation();
  const [reviewIndex, setReviewIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { id, name, rating } = sampleReviews[reviewIndex];

  useEffect(() => {
    if (paused) return undefined;

    const timer = window.setInterval(() => {
      setReviewIndex((current) => (current + 1) % sampleReviews.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section id="reviews" className="py-[clamp(62px,8vw,116px)]" aria-labelledby="studio-reviews-title">
      <div className="studio-container">
        <p className="studio-eyebrow">{t('reviews.sampleLabel')}</p>
        <h2 id="studio-reviews-title" className="studio-display">{t('reviews.title')} <em>{t('reviews.emphasis')}</em></h2>
        <p className="studio-description">{t('reviews.description')}</p>
        <div
          className="mt-8 grid min-h-72 items-center rounded-2xl border border-(--studio-line) border-l-4 border-l-(--studio-accent) bg-(--studio-paper) px-6 py-7 sm:p-8 lg:p-10"
          onPointerEnter={(event) => setPaused(event.pointerType === 'mouse')}
          onPointerLeave={() => setPaused(false)}
        >
          <figure key={id} className="grid gap-5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-8 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-x-12">
            <div aria-hidden="true" className="grid size-16 place-items-center rounded-xl bg-(--studio-warm) text-(--studio-accent) sm:row-span-2 sm:size-auto sm:min-h-48">
              <Quote strokeWidth={1.25} className="size-8 sm:size-12 lg:size-16" />
            </div>
            <blockquote className="max-w-4xl font-(family-name:--studio-display) text-[clamp(1.35rem,2.8vw,2.5rem)] leading-[1.35] text-pretty italic">
              {t(`reviews.quotes.${id}`)}
            </blockquote>
            <figcaption className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 self-end border-t border-(--studio-line) pt-4 sm:col-start-2">
              <span className="text-sm font-semibold sm:text-base">{name}</span>
              <div className="flex gap-1.5 text-(--studio-accent)" role="img" aria-label={t('reviews.rating', { rating })}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={17} aria-hidden="true" className={star <= rating ? 'fill-current' : 'opacity-40'} />
                ))}
              </div>
            </figcaption>
          </figure>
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
  return <><Hero /><About /><Process /><ServicesSection /><Work /><Partners /><TeamSection /><Reviews /><Contact /></>;
}
