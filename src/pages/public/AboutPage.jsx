import { Link } from 'react-router-dom';
import { Compass, Eye, HeartHandshake, Target, ArrowRight } from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import { WhatsAppCTA } from '../../components/common/WhatsAppButton';
import { useSettings } from '../../hooks/useSettings';
import aboutHero from '../../assets/travel/page-about.webp';

export default function AboutPage() {
  const { settings } = useSettings();
  const values = Array.isArray(settings.about_values) ? settings.about_values : [];
  const whyChoose = Array.isArray(settings.why_choose_us) ? settings.why_choose_us : [];

  return (
    <TravelPageBackdrop image={aboutHero}>
      <SEO
        title="About Us"
        description={`Learn about ${settings.business_name}, our travel planning philosophy, mission, and values.`}
      />

      <TravelPageHero
        eyebrow="About the agency"
        title="Crafting Calm, Considered Travel Experiences"
        description={`${settings.tagline} — Our agency story, mission, vision, and contact details are managed from the admin content manager.`}
      />

      {/* Story Section */}
      <section className="py-10 sm:py-12">
        <div className="container-page grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-ivory-300 shadow-soft">
              <SafeImage
                src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1400&q=80"
                alt="Scenic open road travel journey"
                aspectRatio="aspect-[4/3]"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-50 px-3.5 py-1 text-xs font-semibold text-forest-700">
              <Compass className="h-3.5 w-3.5" />
              Our Story (Editable Agency Profile)
            </span>
            <h2 className="font-serif text-3xl font-semibold text-ink-900">
              Welcome to {settings.business_name}
            </h2>
            <p className="whitespace-pre-line text-base leading-relaxed text-ink-700">
              {settings.about_story}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/packages" className="btn-primary">
                Browse Tour Packages
                <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppCTA label="Talk to a Planner" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-y border-ivory-300/70 bg-ivory-200/50 py-10 sm:py-12">
        <div className="container-page grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="card-surface p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-ink-900">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
              {settings.about_mission}
            </p>
          </div>

          <div className="card-surface p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-ink-900">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-600 sm:text-base">
              {settings.about_vision}
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-10 sm:py-12">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">
              Guiding Principles
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink-900">
              Our Core Values
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {values.map((val) => (
              <div key={val.title} className="card-surface p-6">
                <HeartHandshake className="h-6 w-6 text-sand-600" />
                <h3 className="mt-4 font-serif text-xl font-semibold text-ink-900">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">
                  {val.description}
                </p>
              </div>
            ))}
          </div>

          {whyChoose.length > 0 && (
            <div className="mt-16 rounded-3xl border border-ivory-300 bg-white p-8 sm:p-10">
              <h2 className="font-serif text-2xl font-semibold text-ink-900 sm:text-3xl">
                Why Travellers Choose Us
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {whyChoose.map((item) => (
                  <div key={item.title} className="border-l-2 border-sand-500 pl-4">
                    <h3 className="font-sans text-base font-semibold text-ink-900">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-ink-500">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </TravelPageBackdrop>
  );
}
