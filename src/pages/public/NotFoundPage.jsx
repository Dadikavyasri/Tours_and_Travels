import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import SEO from '../../components/common/SEO';
import TravelPageBackdrop from '../../components/common/TravelPageBackdrop';
import TravelPageHero from '../../components/common/TravelPageHero';
import notFoundBackground from '../../assets/travel/page-stories.webp';

export default function NotFoundPage() {
  return (
    <TravelPageBackdrop image={notFoundBackground}>
      <SEO title="Page Not Found" />
      <TravelPageHero
        eyebrow="A detour"
        title="Page Not Found"
        description="The page you requested does not exist or may have been moved."
      />
      <div className="container-page py-10 text-center sm:py-14">
        <Compass className="mx-auto h-12 w-12 text-teal-600" />
        <h2 className="mt-4 font-serif text-3xl font-semibold text-ink-900">
          Let&apos;s get you back on track
        </h2>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/home" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <Link to="/packages" className="btn-secondary">
            Explore Packages
          </Link>
        </div>
      </div>
    </TravelPageBackdrop>
  );
}
