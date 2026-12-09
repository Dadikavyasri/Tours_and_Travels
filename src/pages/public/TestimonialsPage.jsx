import { Link } from 'react-router-dom';
import { Star, Info, ArrowRight } from 'lucide-react';
import SEO from '../../components/common/SEO';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import { DEMO_TESTIMONIALS } from '../../config/demoContent';
import testimonialsHero from '../../assets/travel/page-testimonials.webp';

export default function TestimonialsPage() {
  return (
    <TravelPageBackdrop image={testimonialsHero}>
      <SEO
        title="Testimonials"
        description="Sample traveller review layout and placeholder cards pending verified customer testimonials."
      />

      <TravelPageHero
        eyebrow="Client feedback showcase"
        title="Traveller Testimonials"
        description="A travel-inspired place for genuine customer experiences. The cards below are labelled sample placeholders."
      >
          <div className="flex max-w-3xl items-start gap-3 rounded-2xl border border-sand-300/70 bg-ivory-50/95 p-4 text-sm text-ink-800 shadow-card">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-sand-600" />
            <p>
              <strong>Demo Content Notice:</strong> The cards below are labelled sample placeholders demonstrating the review layout. Replace them with genuine, verified traveller reviews before publishing commercially.
            </p>
          </div>
      </TravelPageHero>

      <section className="py-8 sm:py-10">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {DEMO_TESTIMONIALS.map((item) => (
              <article key={item.id} className="card-surface flex flex-col justify-between p-7">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1 text-sand-500">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="rounded-full bg-sand-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sand-600">
                      Demo Placeholder
                    </span>
                  </div>
                  <p className="mt-4 font-serif text-lg italic leading-relaxed text-ink-800">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-ivory-200 pt-4">
                  <p className="text-sm font-semibold text-ink-900">{item.author}</p>
                  <p className="text-xs text-ink-500">{item.location}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 rounded-2xl border border-ivory-300 bg-white p-8 text-center">
            <h2 className="font-serif text-2xl font-semibold text-ink-900">
              Planning a Holiday With Us?
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-ink-500">
              Speak directly with our travel planners to build a custom itinerary for your dates.
            </p>
            <Link to="/contact" className="btn-primary mt-5">
              Plan Your Trip <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </TravelPageBackdrop>
  );
}
