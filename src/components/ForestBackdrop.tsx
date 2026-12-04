interface ForestBackdropProps {
  backgroundUrl?: string;
  showSpores?: boolean;
}

const SPORES = [
  { left: '6%', size: 5, duration: '14s', delay: '0s', amber: false },
  { left: '14%', size: 4, duration: '18s', delay: '-4s', amber: true },
  { left: '22%', size: 6, duration: '16s', delay: '-8s', amber: false },
  { left: '31%', size: 4, duration: '21s', delay: '-2s', amber: false },
  { left: '40%', size: 5, duration: '15s', delay: '-11s', amber: false },
  { left: '49%', size: 7, duration: '19s', delay: '-6s', amber: false },
  { left: '58%', size: 4, duration: '17s', delay: '-13s', amber: true },
  { left: '67%', size: 6, duration: '14s', delay: '-3s', amber: false },
  { left: '75%', size: 5, duration: '20s', delay: '-9s', amber: false },
  { left: '83%', size: 4, duration: '16s', delay: '-5s', amber: true },
  { left: '91%', size: 6, duration: '18s', delay: '-12s', amber: false },
  { left: '96%', size: 4, duration: '15s', delay: '-7s', amber: false },
];

export function ForestBackdrop({
  backgroundUrl = '/images/craftcore-forest-bg.jpg',
  showSpores = true,
}: ForestBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030612]"
    >
      {/* Full-bleed Customizable Wallpaper with Subtle Drift */}
      <img
        src={backgroundUrl || '/images/craftcore-forest-bg.jpg'}
        alt=""
        className="animate-bg-drift h-full w-full object-cover object-center opacity-85"
      />

      {/* Atmospheric Midnight Indigo + Cyan Contrast Overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(30, 58, 138, 0.18), rgba(3, 6, 20, 0.56) 75%), linear-gradient(to bottom, rgba(3, 6, 18, 0.42), rgba(3, 6, 18, 0.58))',
        }}
      />

      {/* Floating Bioluminescent Spores & Warm Lantern Embers */}
      {showSpores &&
        SPORES.map((spore, idx) => (
          <span
            key={idx}
            style={{
              left: spore.left,
              bottom: '-24px',
              width: `${spore.size}px`,
              height: `${spore.size}px`,
              animationDuration: spore.duration,
              animationDelay: spore.delay,
            }}
            className={`animate-spore absolute rounded-full ${
              spore.amber
                ? 'bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.95)]'
                : 'bg-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.95)]'
            }`}
          />
        ))}
    </div>
  );
}
