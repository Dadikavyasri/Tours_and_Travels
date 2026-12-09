import SafeImage from '../common/SafeImage';

export default function AdminBackdrop({ image, variant = 'light' }) {
  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className="admin-backdrop-fade pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <SafeImage
        src={image}
        alt=""
        wrapperClassName="absolute inset-0 h-full w-full"
        className="h-full w-full object-cover"
      />
      {isDark ? (
        <div className="absolute inset-0 bg-gradient-to-b from-forest-900/80 via-forest-900/60 to-forest-900/80" />
      ) : (
        <>
          <div className="absolute inset-0 bg-ivory-50/90 backdrop-blur-[2px]" />
          <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-forest-700/10 via-forest-600/5 to-transparent" />
        </>
      )}
    </div>
  );
}
