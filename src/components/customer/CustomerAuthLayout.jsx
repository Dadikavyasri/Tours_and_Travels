import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../common/SEO';
import SafeImage from '../common/SafeImage';
import { useSettings } from '../../hooks/useSettings';

export default function CustomerAuthLayout({
  image,
  title,
  eyebrow,
  description,
  children,
}) {
  const { settings } = useSettings();

  return (
    <main className="relative isolate min-h-svh bg-forest-900">
      <SEO title={title} description={description} />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <SafeImage
          src={image}
          alt=""
          priority
          wrapperClassName="absolute inset-0 h-full w-full"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-900/80 via-forest-900/55 to-forest-900/80" />
      </div>

      <div className="container-page relative z-10 grid min-h-svh items-center gap-8 py-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,34rem)] lg:gap-12 lg:py-3">
        <section className="flex flex-col justify-between gap-8 lg:min-h-[calc(100svh-4rem)] lg:py-5">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-forest-900/25 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to website
          </Link>
          <div className="max-w-xl py-10 lg:py-0">
            <span className="inline-flex rounded-full border border-sand-300/50 bg-forest-900/35 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-sand-200 backdrop-blur">
              {eyebrow}
            </span>
            <h1 className="mt-5 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
              {description}
            </p>
          </div>
          <p className="hidden text-xs tracking-wide text-white/70 sm:block">
            Thoughtful journeys, made personal.
          </p>
        </section>

        <section className="flex items-center justify-center">
          <div className="w-full max-w-lg">
            <Link to="/" className="mb-5 inline-flex items-center gap-3 lg:mb-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-700 text-sand-300 shadow-sm">
                <Compass className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-serif text-lg font-semibold leading-tight text-white">
                  {settings.business_name}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-widest text-sand-200">
                  Traveller Account
                </span>
              </span>
            </Link>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
