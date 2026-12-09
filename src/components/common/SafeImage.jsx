import { useState } from 'react';
import { Compass } from 'lucide-react';
import fallbackImage from '../../assets/travel/page-destinations.webp';

export default function SafeImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  aspectRatio = '',
  priority = false,
  objectFit = 'cover',
}) {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [fallbackErrored, setFallbackErrored] = useState(false);

  const effectiveSrc = !errored && src ? src : fallbackImage;
  const objectFitClass = objectFit === 'contain' ? 'object-contain' : 'object-cover';

  return (
    <div className={`relative overflow-hidden bg-ivory-200 ${aspectRatio} ${wrapperClassName}`}>
      {(!loaded || fallbackErrored) && (
        <div className="absolute inset-0 flex items-center justify-center bg-ivory-200 text-forest-700/30">
          <Compass className={`h-7 w-7 ${fallbackErrored ? '' : 'animate-pulse'}`} />
        </div>
      )}
      {!fallbackErrored && (
        <img
          src={effectiveSrc}
          alt={
            alt === ''
              ? ''
              : errored || !src
                ? 'Scenic travel landscape'
                : (alt || 'Travel destination photograph')
          }
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (!errored && src && src !== fallbackImage) {
              setErrored(true);
            } else {
              setFallbackErrored(true);
              setLoaded(true);
            }
          }}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${objectFitClass} ${className}`}
        />
      )}
    </div>
  );
}
