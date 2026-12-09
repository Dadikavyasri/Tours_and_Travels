import SafeImage from './SafeImage';

export default function TravelPageBackdrop({ image, children }) {
  return (
    <div className="relative isolate min-h-[calc(100svh-5rem)]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 top-20 z-0"
      >
        <SafeImage
          src={image}
          alt=""
          priority
          wrapperClassName="absolute inset-0 h-full w-full"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-ivory-50/80 backdrop-blur-[1px]" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
