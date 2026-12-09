import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Compass,
  Headphones,
  MessageCircle,
  Phone,
  Route,
  ShieldCheck,
} from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import useScrollReveal from '../../components/landing/useScrollReveal';
import { useCustomerAuth } from '../../hooks/useCustomerAuth';
import { useSettings } from '../../hooks/useSettings';
import { DEMO_DESTINATIONS } from '../../config/demoContent';
import { buildTelUrl, buildWhatsAppUrl } from '../../utils/formatters';
import pageDestinationsImage from '../../assets/travel/page-destinations.webp';
import pageAboutImage from '../../assets/travel/page-about.webp';
import pagePackagesImage from '../../assets/travel/page-packages.webp';
import pageStoriesImage from '../../assets/travel/page-stories.webp';
import pageGalleryImage from '../../assets/travel/page-gallery.webp';

const HERO_SLIDES = [
  pageDestinationsImage,
  pageAboutImage,
  pagePackagesImage,
  pageStoriesImage,
];

const VALUE_ICONS = [Compass, ShieldCheck, Route, Headphones];
const CURRENT_YEAR = new Date().getFullYear();

const JOURNEY_STEPS = [
  {
    title: 'Create your free account',
    description: 'Save your traveller details and keep your trip requests together.',
  },
  {
    title: 'Explore packages and send an enquiry',
    description: 'Choose a starting point or tell us what kind of journey you have in mind.',
  },
  {
    title: 'Get a personalised itinerary',
    description: 'Our team will follow up with a tailored proposal before anything is confirmed.',
  },
];

function Reveal({ children, className = '', delay = 0 }) {
  const [ref, isVisible] = useScrollReveal();

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function LandingLoadingScreen() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-forest-900" role="status">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/30 border-t-sand-400 motion-reduce:animate-none" />
        <p className="sr-only">Checking your traveller account</p>
      </div>
    </main>
  );
}

export default function LandingPage() {
  const { settings } = useSettings();
  const { user, loading } = useCustomerAuth();
  const [activeSlide, setActiveSlide] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const values = Array.isArray(settings.why_choose_us) ? settings.why_choose_us.slice(0, 4) : [];

  useEffect(() => {
    if (loading || user || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [loading, user]);

  useEffect(() => {
    const updateScrolledState = () => setScrolled(window.scrollY > 24);
    updateScrolledState();
    window.addEventListener('scroll', updateScrolledState, { passive: true });

    return () => window.removeEventListener('scroll', updateScrolledState);
  }, []);

  if (loading) {
    return (
      <>
        <SEO title="Welcome" description={settings.hero_subtitle} />
        <LandingLoadingScreen />
      </>
    );
  }

  if (user) {
    return (
      <>
        <SEO title="Welcome" description={settings.hero_subtitle} />
        <Navigate replace to="/home" />
      </>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number || settings.phone,
    `Hello ${settings.business_name}, I'd like to plan a trip.`
  );

  return (
    <>
      <SEO title="Welcome" description={settings.hero_subtitle} />

      <main className="bg-ivory-50 text-ink-900">
        <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-forest-900 text-white">
          <div className="absolute inset-0" aria-hidden="true">
            {HERO_SLIDES.map((image, index) => (
              <div
                key={image}
                className={`landing-slide absolute inset-0 ${activeSlide === index ? 'is-active' : ''}`}
              >
                <SafeImage
                  src={image}
                  alt=""
                  priority={index === 0}
                  wrapperClassName="h-full w-full"
                  className="landing-slide-image h-full w-full object-cover"
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-b from-forest-900/70 via-forest-900/45 to-forest-900/80" />
          </div>

          <header
            className={`fixed inset-x-0 top-0 z-30 border-b transition-colors duration-300 ${
              scrolled
                ? 'border-white/10 bg-forest-900/80 shadow-lg backdrop-blur-xl'
                : 'border-transparent bg-transparent'
            }`}
          >
            <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
              <Link
                to="/"
                aria-label={`${settings.business_name} landing page`}
                className="inline-flex min-w-0 items-center gap-2.5 rounded-lg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-900"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-sand-200 backdrop-blur-sm">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-serif text-sm font-semibold leading-tight sm:text-lg">
                    {settings.business_name}
                  </span>
                  <span className="hidden truncate text-[10px] font-medium uppercase tracking-[0.16em] text-white/75 sm:block">
                    {settings.tagline}
                  </span>
                </span>
              </Link>

              <Link
                to="/customer/login"
                className="inline-flex shrink-0 items-center justify-center rounded-full border border-white/45 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-forest-900 sm:px-5"
              >
                Sign In
              </Link>
            </div>
          </header>

          <div className="container-page relative z-10 w-full py-28 text-center sm:py-32">
            <div className="mx-auto max-w-4xl">
              <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-forest-900/25 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-sand-200 backdrop-blur-sm sm:text-xs">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                {settings.tagline}
              </p>
              <h1 className="mt-7 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                {settings.hero_title}
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base md:text-lg">
                {settings.hero_subtitle}
              </p>
              <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                <Link
                  to="/customer/register"
                  className="btn-sand px-7 py-3.5 text-base shadow-[0_8px_30px_rgba(212,175,105,0.28)] transition hover:-translate-y-1 hover:shadow-[0_12px_36px_rgba(212,175,105,0.4)] focus-visible:ring-offset-forest-900"
                >
                  Get Started <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <Link
                  to="/customer/login"
                  className="inline-flex items-center justify-center rounded-full border border-white/45 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest-900"
                >
                  I already have an account
                </Link>
              </div>
            </div>
          </div>

          <a
            href="#why-travel"
            className="landing-scroll-indicator absolute bottom-7 left-1/2 z-10 inline-flex -translate-x-1/2 flex-col items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white/80 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Discover more <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </section>

        <section id="why-travel" className="scroll-mt-20 bg-ivory-50 py-16 sm:py-20 lg:py-24">
          <div className="container-page">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Made for the way you travel</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-forest-900 sm:text-4xl">
                Why travel with us
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-600 sm:text-base">
                Thoughtful planning, attentive support, and journeys shaped around what matters to you.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
              {values.map((value, index) => {
                const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
                return (
                  <Reveal key={`${value.title}-${index}`} delay={index * 80}>
                    <article className="h-full rounded-2xl border border-ivory-300/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-card">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-serif text-xl font-semibold text-forest-900">{value.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-600">{value.description}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-ivory-300/70 bg-white py-16 sm:py-20 lg:py-24">
          <div className="container-page">
            <Reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">A world of possibility</p>
                <h2 className="mt-3 font-serif text-3xl font-semibold text-forest-900 sm:text-4xl">
                  Popular destinations
                </h2>
              </div>
              <Link
                to="/home"
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-forest-700 hover:text-forest-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700"
              >
                Explore the website <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
              {DEMO_DESTINATIONS.slice(0, 4).map((destination, index) => (
                <Reveal key={destination.name} delay={index * 70}>
                  <Link
                    to={`/packages?destination=${encodeURIComponent(destination.name)}`}
                    className="group relative block h-72 overflow-hidden rounded-2xl bg-forest-900 shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-700 focus-visible:ring-offset-2 sm:h-80"
                  >
                    <SafeImage
                      src={destination.image}
                      alt={`${destination.name}, ${destination.region} travel destination`}
                      wrapperClassName="absolute inset-0 h-full w-full"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sand-200">{destination.region}</p>
                      <h3 className="mt-1 font-serif text-2xl font-semibold">{destination.name}</h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/85">{destination.summary}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-ivory-100 py-16 sm:py-20 lg:py-24">
          <div className="container-page">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">Simple from the start</p>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-forest-900 sm:text-4xl">How it works</h2>
            </Reveal>

            <div className="relative mt-10 grid gap-8 md:grid-cols-3 lg:mt-14">
              <div className="absolute left-[16.7%] right-[16.7%] top-7 hidden border-t border-dashed border-forest-200 md:block" aria-hidden="true" />
              {JOURNEY_STEPS.map((step, index) => (
                <Reveal key={step.title} delay={index * 100} className="relative z-10 text-center">
                  <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border-4 border-ivory-100 bg-forest-700 font-serif text-xl font-semibold text-white shadow-md">
                    {index + 1}
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-semibold text-forest-900">{step.title}</h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-600">{step.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="relative isolate overflow-hidden bg-forest-900 py-20 text-center sm:py-24">
          <div className="absolute inset-0 z-0" aria-hidden="true">
            <SafeImage
              src={pageGalleryImage}
              alt=""
              wrapperClassName="h-full w-full"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-900/90 via-forest-900/70 to-forest-900/85" />
          </div>
          <Reveal className="container-page relative z-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sand-200">Start dreaming</p>
            <h2 className="mt-3 font-serif text-3xl font-semibold text-white sm:text-4xl md:text-5xl">
              Your next journey starts here
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Create your free account and tell us where you would like to go.
            </p>
            <Link
              to="/customer/register"
              className="btn-sand mt-8 px-7 py-3.5 text-base transition hover:-translate-y-1 focus-visible:ring-offset-forest-900"
            >
              Get Started <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </main>

      <footer className="bg-forest-900 text-ivory-100">
        <div className="container-page flex flex-col gap-6 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-lg font-semibold text-white">{settings.business_name}</p>
            <p className="mt-1 text-xs text-white/65">&copy; {CURRENT_YEAR} {settings.business_name}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
            <a href={buildTelUrl(settings.phone)} className="inline-flex items-center gap-2 text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400">
              <Phone className="h-4 w-4 text-sand-200" aria-hidden="true" />
              {settings.phone}
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400">
              <MessageCircle className="h-4 w-4 text-sand-200" aria-hidden="true" />
              WhatsApp
            </a>
            <Link to="/customer/login" className="text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400">
              Sign In
            </Link>
            <Link to="/customer/register" className="text-white/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand-400">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
