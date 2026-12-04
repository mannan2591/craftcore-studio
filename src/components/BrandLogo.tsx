interface BrandLogoProps {
  isAdmin?: boolean;
  brandName?: string;
  brandAccent?: string;
  tagline?: string;
  logoUrl?: string;
  subtitle?: string;
}

export function BrandLogo({
  isAdmin = false,
  brandName = 'CraftCore',
  brandAccent = 'Studio',
  tagline = 'Minecraft Resource Hub',
  logoUrl = '/images/craftcore-logo.png',
  subtitle,
}: BrandLogoProps) {
  const resolvedSubtitle =
    subtitle ?? (isAdmin ? 'Admin Console' : tagline);

  return (
    <div className="flex items-center gap-2.5 text-left shrink-0">
      <div
        className={`animate-glow-breathe relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border bg-white/95 backdrop-blur-md transition-transform duration-300 group-hover:scale-105 group-hover:rotate-2 ${
          isAdmin
            ? 'border-amber-300/80 shadow-[0_0_24px_rgba(245,158,11,0.3)]'
            : 'border-white/70 shadow-[0_0_24px_rgba(129,140,248,0.35)]'
        }`}
      >
        <img
          src={logoUrl || '/images/craftcore-logo.png'}
          alt={`${brandName} ${brandAccent} logo`}
          className="h-full w-full object-cover"
        />
      </div>
      <div>
        <div className="font-display flex items-center gap-1.5 text-base font-bold tracking-tight text-white leading-none">
          {brandName}
          <span className={isAdmin ? 'text-amber-300' : 'text-sky-300'}>
            {isAdmin ? 'Admin' : brandAccent}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-blue-200/75">
          {resolvedSubtitle}
        </p>
      </div>
    </div>
  );
}
