export default function TravelPageHero({
  eyebrow,
  title,
  description,
  children,
  compact = false,
}) {
  return (
    <section className="relative isolate border-b border-white/15 bg-transparent">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-forest-900/90 via-forest-900/72 to-forest-900/45"
      />
      <div className={`container-page relative z-10 ${compact ? 'py-7 sm:py-9' : 'py-9 sm:py-12'}`}>
        <div className="max-w-3xl">
          {eyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand-300">
              {eyebrow}
            </p>
          )}
          {title && (
            <h1 className="mt-2 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>
          )}
          {description && (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {description}
            </p>
          )}
        </div>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
