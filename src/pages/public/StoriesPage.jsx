import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight, X } from 'lucide-react';
import SEO from '../../components/common/SEO';
import SafeImage from '../../components/common/SafeImage';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import { DEMO_STORIES } from '../../config/demoContent';
import storiesHero from '../../assets/travel/page-stories.webp';

export default function StoriesPage() {
  const [activeStory, setActiveStory] = useState(null);

  return (
    <TravelPageBackdrop image={storiesHero}>
      <SEO
        title="Travel Stories & Guides"
        description="Editorial travel planning guides, seasonal insights, and destination notes (replaceable demo articles)."
      />

      <TravelPageHero
        eyebrow="Editable demo editorial content"
        title="Travel Stories & Planning Guides"
        description="Thoughtful seasonal advice and route notes for upcoming journeys. Sample guides below are replaceable editorial content."
      />

      <section className="py-8 sm:py-10">
        <div className="container-page grid grid-cols-1 gap-8 md:grid-cols-2">
          {DEMO_STORIES.map((story) => (
            <article
              key={story.id}
              className="card-surface group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="relative overflow-hidden">
                <SafeImage
                  src={story.image}
                  alt={story.title}
                  aspectRatio="aspect-[16/10]"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-ivory-50/95 px-3 py-1 text-[11px] font-semibold text-forest-700">
                  Demo Guide
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between text-xs font-medium text-teal-700">
                  <span>{story.category}</span>
                  <span className="inline-flex items-center gap-1 text-ink-400">
                    <Clock className="h-3.5 w-3.5" />
                    {story.readTime}
                  </span>
                </div>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-ink-900">
                  {story.title}
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-500">
                  {story.excerpt}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-ivory-200 pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveStory(story)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-teal-700"
                  >
                    Read Full Guide <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    to="/contact"
                    className="text-xs font-semibold text-ink-500 hover:text-forest-700"
                  >
                    Plan Similar Trip
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveStory(null)}
        >
          <article
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-soft"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <SafeImage
                src={activeStory.image}
                alt={activeStory.title}
                aspectRatio="aspect-[16/9]"
              />
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-ink-900 shadow hover:bg-white"
                aria-label="Close guide"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-teal-700">
                <span>{activeStory.category}</span>
                <span>•</span>
                <span>{activeStory.readTime}</span>
                <span className="rounded-full bg-sand-100 px-2.5 py-0.5 text-sand-600">
                  Editable Demo Guide
                </span>
              </div>
              <h2 className="mt-3 font-serif text-3xl font-semibold text-ink-900">
                {activeStory.title}
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-ink-700 sm:text-base">
                {activeStory.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-ivory-200 pt-5">
                <Link to="/packages" className="btn-primary">
                  Explore Related Packages
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="btn-secondary"
                >
                  Close
                </button>
              </div>
            </div>
          </article>
        </div>
      )}
    </TravelPageBackdrop>
  );
}
