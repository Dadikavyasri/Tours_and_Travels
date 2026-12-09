import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Info } from 'lucide-react';
import SEO from '../../components/common/SEO';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import { WhatsAppCTA } from '../../components/common/WhatsAppButton';
import { DEMO_FAQS } from '../../config/demoContent';
import faqHero from '../../assets/travel/page-faq.webp';

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <TravelPageBackdrop image={faqHero}>
      <SEO
        title="Frequently Asked Questions"
        description="Answers regarding booking enquiries, itinerary customization, payments, cancellations, and travel support."
      />

      <TravelPageHero
        eyebrow="Traveller information"
        title="Frequently Asked Questions"
        description="Answers about booking enquiries, custom itineraries, payments, cancellations, and travel support."
      >
          <div className="flex max-w-3xl items-start gap-3 rounded-2xl border border-sand-300/70 bg-ivory-50/95 p-4 text-sm text-ink-800 shadow-card">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-sand-600" />
            <p>
              These answers are editable placeholder policies provided for launch readiness. Update payment, refund, and visa notes to match your official agency terms before live promotion.
            </p>
          </div>
      </TravelPageHero>

      <section className="py-8 sm:py-10">
        <div className="container-page max-w-4xl">
          <div className="space-y-3">
            {DEMO_FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="card-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-ivory-50"
                  >
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                        {item.category}
                      </span>
                      <span className="mt-1 block font-serif text-lg font-semibold text-ink-900 sm:text-xl">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-forest-700 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-ivory-200 px-6 py-5 text-sm leading-relaxed text-ink-600 sm:text-base">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-2xl border border-ivory-300 bg-white p-8 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-ink-900">
                Still Have Questions?
              </h2>
              <p className="mt-1 text-sm text-ink-500">
                Reach out directly via enquiry form or WhatsApp for quick clarification.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact" className="btn-primary">
                Send an Enquiry
              </Link>
              <WhatsAppCTA label="WhatsApp Us" />
            </div>
          </div>
        </div>
      </section>
    </TravelPageBackdrop>
  );
}
