import { ArrowRight, Check, Download, HardDrive, Play, Share2, Star } from 'lucide-react';
import { useState } from 'react';
import { formatCompactNumber } from '../services/resourceService';
import type { Resource } from '../types/resource';
import { CategoryBadge } from './CategoryBadge';

interface ResourceCardProps {
  resource: Resource;
  index?: number;
  onSelect: (resource: Resource) => void;
  onQuickDownload: (resource: Resource) => void;
  onShare?: (resource: Resource) => void;
}

export function ResourceCard({
  resource,
  index = 0,
  onSelect,
  onQuickDownload,
  onShare,
}: ResourceCardProps) {
  const [justDownloaded, setJustDownloaded] = useState(false);
  const [justShared, setJustShared] = useState(false);

  const handleQuickDownload = () => {
    onQuickDownload(resource);
    setJustDownloaded(true);
    setTimeout(() => setJustDownloaded(false), 1400);
  };

  const handleShare = () => {
    onShare?.(resource);
    setJustShared(true);
    setTimeout(() => setJustShared(false), 1500);
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      className="glass-card animate-stagger group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-sky-400/55 hover:shadow-[0_24px_56px_-14px_rgba(56,189,248,0.34)]"
    >
      {/* Thumbnail Banner */}
      <div
        onClick={() => onSelect(resource)}
        className="relative aspect-[16/9] w-full cursor-pointer overflow-hidden border-b border-white/35 bg-black/20"
      >
        <img
          src={resource.thumbnailUrl}
          alt={resource.title}
          className="h-full w-full object-cover opacity-90 transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04081a]/75 via-transparent to-black/25" />

        {/* Top Badges */}
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <CategoryBadge category={resource.category} />
            {resource.featured && (
              <span className="rounded-md border border-sky-300/40 bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-md">
                Featured
              </span>
            )}
            {resource.youtubeUrl && (
              <span className="inline-flex items-center gap-1 rounded-md border border-rose-300/40 bg-rose-500/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-100 backdrop-blur-md">
                <Play className="h-2.5 w-2.5 fill-current" />
                Video
              </span>
            )}
          </div>

          {resource.isPaid && resource.priceUsd ? (
            <span className="rounded-lg border border-amber-300/40 bg-amber-500/20 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-amber-200 backdrop-blur-md shadow-sm">
              ${resource.priceUsd.toFixed(2)}
            </span>
          ) : (
            <span className="rounded-lg border border-sky-300/35 bg-sky-500/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-md shadow-sm">
              Free
            </span>
          )}
        </div>

        {/* Bottom Overlay: File Type & Version */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px]">
          <span className="rounded-md border border-white/35 bg-[#050b24]/45 px-2 py-0.5 font-mono text-sky-300 backdrop-blur-md">
            {resource.fileType}
          </span>
          <span className="rounded-md border border-white/35 bg-[#050b24]/45 px-2 py-0.5 font-mono text-blue-100 backdrop-blur-md">
            {resource.version}
          </span>
        </div>
      </div>

      {/* Card Body (95% Transparent Glass) */}
      <div className="flex flex-1 flex-col p-4">
        <h2
          onClick={() => onSelect(resource)}
          className="font-display mb-1.5 cursor-pointer text-base font-bold leading-snug text-white transition-colors group-hover:text-sky-300 line-clamp-1"
        >
          {resource.title}
        </h2>

        <p className="mb-3.5 text-xs leading-relaxed text-blue-100/80 line-clamp-2">
          {resource.tagline}
        </p>

        {/* Supported MC Versions */}
        <div className="mb-4 flex flex-wrap gap-1.5">
          {resource.mcVersions.slice(0, 3).map((ver) => (
            <span
              key={ver}
              className="rounded-md border border-white/35 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-medium text-blue-100 transition-colors group-hover:border-sky-300/35"
            >
              {ver}
            </span>
          ))}
          {resource.mcVersions.length > 3 && (
            <span className="rounded-md border border-white/35 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-blue-200/75">
              +{resource.mcVersions.length - 3}
            </span>
          )}
        </div>

        {/* Meta Stats + User Actions */}
        <div className="mt-auto space-y-3 border-t border-white/35 pt-3">
          <div className="flex items-center justify-between text-xs text-blue-100/75">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-100/85">
                <HardDrive className="h-3.5 w-3.5 text-sky-300/80" />
                {resource.fileSize}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-sky-200">
                <Download className="h-3.5 w-3.5 text-sky-300" />
                {formatCompactNumber(resource.downloads)}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {resource.rating.toFixed(1)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect(resource)}
              className="glass-shine flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all duration-200 hover:border-sky-300/55 hover:bg-blue-400/[0.14] hover:text-sky-100 active:scale-[0.98]"
            >
              <span>View</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>

            {onShare && (
              <button
                type="button"
                onClick={handleShare}
                title={`Copy shareable link for ${resource.title}`}
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md transition-all duration-200 active:scale-90 ${
                  justShared
                    ? 'border-sky-300 bg-sky-400 text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.65)]'
                    : 'border-white/35 bg-white/[0.05] text-blue-100 hover:border-sky-300/60 hover:bg-white/[0.14] hover:text-white'
                }`}
              >
                {justShared ? (
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={handleQuickDownload}
              title={`Download ${resource.fileName}`}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border backdrop-blur-md transition-all duration-200 active:scale-90 ${
                justDownloaded
                  ? 'border-sky-300 bg-sky-400 text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.65)]'
                  : 'border-sky-400/35 bg-sky-500/[0.12] text-sky-300 hover:bg-sky-400 hover:text-slate-950'
              }`}
            >
              {justDownloaded ? (
                <Check className="h-4 w-4 stroke-[2.5]" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
