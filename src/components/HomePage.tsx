import {
  ArrowRight,
  Box,
  ChevronDown,
  Code2,
  Cpu,
  Dices,
  Download,
  ExternalLink,
  FileCheck2,
  Flame,
  Info,
  LogIn,
  Map as MapIcon,
  MessageSquare,
  Play,
  Search,
  Share2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Store,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatCompactNumber } from '../services/resourceService';
import type { AuthUser } from '../types/auth';
import { roleService } from '../services/roleService';
import type { SiteConfig } from '../types/cms';
import type { CategoryFilter, Resource, ResourceCategory } from '../types/resource';
import type { ShowcaseVideo } from '../types/video';
import { parseYoutubeUrl } from '../utils/youtube';
import { BrandLogo } from './BrandLogo';
import { CategoryBadge } from './CategoryBadge';
import { DiscordIcon } from './DiscordIcon';
import { RevealOnScroll, ScrollProgressBar } from './ScrollEffects';

interface HomePageProps {
  currentUser: AuthUser | null;
  resources: Resource[];
  videos: ShowcaseVideo[];
  siteConfig: SiteConfig;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onGoToStorefront: (category?: CategoryFilter, initialQuery?: string) => void;
  onGoToAdmin: () => void;
  onSelectResource: (resource: Resource) => void;
  onShareResource: (resource: Resource) => void;
  onSignOut: () => void;
}

const POPULAR_TAGS = [
  'skyblock',
  'economy',
  'crates',
  'smp',
  'deluxemenus',
  'bounty',
  'spawn',
  'skript',
];

const CATEGORY_ICONS: Record<ResourceCategory, typeof Box> = {
  Setups: Box,
  Plugins: Cpu,
  Maps: MapIcon,
  Configs: Sliders,
  Skripts: Code2,
};

export function HomePage({
  currentUser,
  resources,
  videos,
  siteConfig,
  onOpenAuth,
  onGoToStorefront,
  onGoToAdmin,
  onSelectResource,
  onShareResource,
  onSignOut,
}: HomePageProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCategory, setHeroCategory] = useState<CategoryFilter>('All');
  const [activeVideo, setActiveVideo] = useState<ShowcaseVideo | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);
  const quickSearchRef = useRef<HTMLInputElement>(null);

  const isAdmin = roleService.getPermissionsForUser(currentUser).accessAdmin;
  const { branding, homepage } = siteConfig;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        quickSearchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const totalDownloads = useMemo(
    () => resources.reduce((sum, item) => sum + item.downloads, 0),
    [resources],
  );

  const categoryCounts = useMemo(() => {
    const map: Record<ResourceCategory, number> = {
      Setups: 0,
      Plugins: 0,
      Maps: 0,
      Configs: 0,
      Skripts: 0,
    };
    for (const r of resources) {
      map[r.category] = (map[r.category] ?? 0) + 1;
    }
    return map;
  }, [resources]);

  const mostDownloaded = useMemo(
    () => [...resources].sort((a, b) => b.downloads - a.downloads).slice(0, 4),
    [resources],
  );

  const categorySections = useMemo(
    () =>
      (
        [
          { category: 'Plugins' as const, title: 'Recent plugins' },
          { category: 'Setups' as const, title: 'Recent server setups' },
          { category: 'Maps' as const, title: 'Recent maps & builds' },
          { category: 'Configs' as const, title: 'Recent configs' },
          { category: 'Skripts' as const, title: 'Recent skripts' },
        ] as const
      ).map((sec) => ({
        ...sec,
        items: resources.filter((r) => r.category === sec.category).slice(0, 4),
      })),
    [resources],
  );

  const handleProtectedCardClick = (resource: Resource) => {
    if (!currentUser) {
      onOpenAuth('signin');
      return;
    }
    onSelectResource(resource);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      onOpenAuth('signin');
      return;
    }
    onGoToStorefront(heroCategory, heroSearch);
  };

  const handleCategoryNavigate = (category: CategoryFilter) => {
    if (!currentUser) {
      onOpenAuth('signin');
      return;
    }
    onGoToStorefront(category);
  };

  const handleSurpriseMe = () => {
    if (!currentUser) {
      onOpenAuth('signin');
      return;
    }
    if (resources.length === 0) {
      onGoToStorefront('All');
      return;
    }
    const pick = resources[Math.floor(Math.random() * resources.length)];
    onSelectResource(pick);
  };

  const activeParsedVideo = activeVideo
    ? parseYoutubeUrl(activeVideo.youtubeUrl)
    : null;

  return (
    <div className="bg-craft-glass-canvas relative z-10 min-h-screen text-slate-100 flex flex-col">
      <ScrollProgressBar />

      {/* Top Navigation Bar (Matching Video Layout + 95% Glass + White Outlines) */}
      <header className="sticky top-0 z-30 border-b border-white/35 bg-[#050b24]/[0.05] backdrop-blur-xl shadow-[0_8px_32px_rgba(2,6,23,0.45)]">
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Brand + Primary Links */}
          <div className="flex items-center gap-6 shrink-0">
            <BrandLogo
              brandName={branding.brandName}
              brandAccent={branding.brandAccent}
              tagline={branding.tagline}
              logoUrl={branding.logoUrl}
            />

            <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-blue-100/85">
              <a href="#top" className="text-white font-semibold hover:text-sky-300 transition-colors">
                Home
              </a>
              <button
                type="button"
                onClick={() => handleCategoryNavigate('All')}
                className="transition-colors hover:text-sky-300"
              >
                Downloads
              </button>
              <a href="#videos" className="transition-colors hover:text-sky-300">
                Videos
              </a>
              <a
                href={branding.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-sky-300"
              >
                <DiscordIcon className="h-3.5 w-3.5 text-indigo-300" />
                Discord
              </a>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onGoToAdmin}
                  className="inline-flex items-center gap-1 text-amber-300 font-semibold hover:text-amber-200 transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin Page
                </button>
              )}
            </nav>
          </div>

          {/* Right: Quick Search (Ctrl+K) + Auth CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden md:flex items-center relative"
            >
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-blue-200/70" />
              <input
                ref={quickSearchRef}
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Quick search..."
                className="glass-input w-48 lg:w-56 rounded-xl py-1.5 pl-8 pr-14 text-xs text-white placeholder-blue-200/50 outline-none"
              />
              <kbd className="pointer-events-none absolute right-2 rounded border border-white/35 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-blue-100/80">
                Ctrl K
              </kbd>
            </form>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onGoToStorefront('All')}
                  className="glass-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.35)]"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>Storefront</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
                >
                  <LogIn className="h-3.5 w-3.5 text-sky-300" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="glass-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.35)]"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Get Access</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10 space-y-12">
        {/* Video-Style 2-Column Hero: Left Search/Stats + Right "Browse by category" Sidebar Box */}
        <section className="animate-fade-up grid gap-7 lg:grid-cols-12 lg:items-start">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/[0.05] px-3 py-1 text-[11px] font-semibold text-sky-200">
                <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                <span>{homepage.heroBadge}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
                {homepage.heroTitlePrefix}{' '}
                <span className="bg-gradient-to-r from-sky-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
                  {homepage.heroTitleHighlight}
                </span>{' '}
                {homepage.heroTitleSuffix}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-blue-100/85">
                {homepage.heroSubtitle}
              </p>

              {/* Inline Stats Row (matching video) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-blue-100/80">
                <span>
                  <strong className="font-mono text-sm text-white">{resources.length}</strong>{' '}
                  resources
                </span>
                <span>
                  <strong className="font-mono text-sm text-white">
                    {formatCompactNumber(totalDownloads)}
                  </strong>{' '}
                  downloads
                </span>
                <span>
                  <strong className="font-mono text-sm text-white">{videos.length}</strong>{' '}
                  YouTube videos
                </span>
                <span>
                  <strong className="font-mono text-sm text-white">5</strong> categories
                </span>
              </div>
            </div>

            {/* Engine / Category Quick Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(['Minecraft', 'Paper', 'Purpur', 'Skript'] as const).map((eng) => (
                <button
                  key={eng}
                  type="button"
                  onClick={() => handleCategoryNavigate('All')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-sky-300/60 hover:bg-white/[0.12]"
                >
                  <Box className="h-3 w-3 text-sky-300" />
                  <span>{eng}</span>
                </button>
              ))}
            </div>

            {/* Primary Search Bar Box */}
            <form onSubmit={handleSearchSubmit} className="space-y-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center rounded-2xl border border-white/40 bg-white/[0.04] p-1.5 backdrop-blur-md">
                <div className="relative flex-1 flex items-center">
                  <Search className="pointer-events-none absolute left-3 h-4 w-4 text-blue-200/70" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search resources"
                    className="w-full bg-transparent py-2 pl-9 pr-3 text-sm text-white placeholder-blue-200/50 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Select category"
                    value={heroCategory}
                    onChange={(e) => setHeroCategory(e.target.value as CategoryFilter)}
                    className="glass-input rounded-xl px-3 py-2 text-xs font-medium text-white outline-none cursor-pointer"
                  >
                    <option value="All" className="bg-[#09122e]">All categories</option>
                    {homepage.categories.map((c) => (
                      <option key={c.category} value={c.category} className="bg-[#09122e]">
                        {c.category}
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    aria-label="Search"
                    className="glass-shine flex h-9 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 text-slate-950 font-bold"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Popular Tag Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-blue-200/75 mr-1">Popular:</span>
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        onOpenAuth('signin');
                        return;
                      }
                      onGoToStorefront('All', tag);
                    }}
                    className="rounded-lg border border-white/35 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-blue-100 transition-colors hover:border-sky-300/60 hover:bg-white/[0.12] hover:text-white"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </form>

            {/* Bottom Actions: Browse All + Surprise Me */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <button
                type="button"
                onClick={() => handleCategoryNavigate('All')}
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-300 transition-colors"
              >
                <span>Browse all resources</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-1.5 text-blue-100/80 hover:text-white transition-colors"
              >
                <Dices className="h-3.5 w-3.5 text-sky-300" />
                <span>Surprise Me</span>
              </button>

              {!currentUser && (
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.06] px-3 py-1.5 font-semibold text-sky-200 hover:bg-white/[0.14]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{homepage.heroPrimaryCta}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Hero Column: "Browse by category" Sidebar Box (Exact Video Feature!) */}
          <aside className="lg:col-span-5 glass-panel rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-white/35 pb-3">
              <h2 className="font-display text-sm font-bold text-white">
                Browse by category
              </h2>
              <span className="font-mono text-[11px] text-sky-200/80">
                {resources.length} total
              </span>
            </div>

            <div className="space-y-1.5">
              {homepage.categories.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.category];
                const count = categoryCounts[cat.category] ?? 0;
                return (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => handleCategoryNavigate(cat.category)}
                    className="group flex w-full items-center justify-between rounded-xl border border-white/35 bg-white/[0.04] px-3.5 py-2.5 text-xs transition-all hover:border-sky-300/65 hover:bg-white/[0.1] hover:translate-x-0.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-sky-300 transition-transform group-hover:scale-110" />
                      <span className="font-medium text-white group-hover:text-sky-200">
                        {cat.category}
                      </span>
                      <span className="font-mono text-[10px] text-blue-200/65">
                        {cat.ext}
                      </span>
                    </div>
                    <span className="rounded-md border border-white/35 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
                      {count}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleCategoryNavigate('All')}
                className="group flex w-full items-center justify-between rounded-xl border border-white/35 bg-white/[0.04] px-3.5 py-2.5 text-xs transition-all hover:border-sky-300/65 hover:bg-white/[0.1] hover:translate-x-0.5"
              >
                <div className="flex items-center gap-2.5">
                  <Flame className="h-4 w-4 text-amber-300" />
                  <span className="font-medium text-white group-hover:text-sky-200">
                    All Resources
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-sky-300" />
              </button>

              <a
                href="#videos"
                className="group flex w-full items-center justify-between rounded-xl border border-white/35 bg-white/[0.04] px-3.5 py-2.5 text-xs transition-all hover:border-sky-300/65 hover:bg-white/[0.1] hover:translate-x-0.5"
              >
                <div className="flex items-center gap-2.5">
                  <Video className="h-4 w-4 text-rose-300" />
                  <span className="font-medium text-white group-hover:text-sky-200">
                    YouTube Showcases
                  </span>
                </div>
                <span className="rounded-md border border-white/35 bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
                  {videos.length}
                </span>
              </a>
            </div>
          </aside>
        </section>

        {/* Most Downloaded 4-Column Row (Matching Video) */}
        {mostDownloaded.length > 0 && (
          <RevealOnScroll direction="up">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  Most downloaded
                </h2>
                <button
                  type="button"
                  onClick={() => handleCategoryNavigate('All')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100 hover:text-sky-300 transition-colors"
                >
                  <span>Browse all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {mostDownloaded.map((res, idx) => (
                  <RevealOnScroll key={res.id} direction="up" delayMs={idx * 60}>
                    <article
                      onClick={() => handleProtectedCardClick(res)}
                      className="glass-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-300/65"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/35">
                        <img
                          src={res.thumbnailUrl}
                          alt={res.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                        <span className="absolute right-2.5 top-2.5 rounded-md border border-white/40 bg-black/55 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                          {res.isPaid && res.priceUsd ? `$${res.priceUsd.toFixed(2)}` : 'ALL'}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-3.5">
                        <h3 className="font-display text-sm font-bold text-white group-hover:text-sky-300 line-clamp-1">
                          {res.title}
                        </h3>
                        <p className="mt-1 text-xs text-blue-100/75 line-clamp-2">
                          {res.tagline}
                        </p>
                        <div className="mt-auto pt-3 flex items-center justify-between border-t border-white/35 text-[11px] text-blue-100/80">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Download className="h-3 w-3 text-sky-300" />
                            {res.downloads.toLocaleString()} downloads
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onShareResource(res);
                              }}
                              title="Copy shareable link for a friend"
                              className="rounded-md border border-white/35 bg-white/[0.06] p-1 text-sky-200 hover:bg-white/[0.15]"
                            >
                              <Share2 className="h-3 w-3" />
                            </button>
                            <ArrowRight className="h-3.5 w-3.5 text-sky-300" />
                          </div>
                        </div>
                      </div>
                    </article>
                  </RevealOnScroll>
                ))}
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* Per-Category 4-Column Horizontal Rows (Recent plugins, Recent server setups, etc. — Exact Video Pattern!) */}
        {categorySections.map(
          (sec) =>
            sec.items.length > 0 && (
              <RevealOnScroll key={sec.category} direction="up">
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                      {sec.title}
                    </h2>
                    <button
                      type="button"
                      onClick={() => handleCategoryNavigate(sec.category)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100 hover:text-sky-300 transition-colors"
                    >
                      <span>Browse category</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {sec.items.map((res, idx) => (
                      <RevealOnScroll key={res.id} direction="up" delayMs={idx * 55}>
                        <article
                          onClick={() => handleProtectedCardClick(res)}
                          className="glass-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-300/65"
                        >
                          <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/35">
                            <img
                              src={res.thumbnailUrl}
                              alt={res.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              loading="lazy"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                            <span className="absolute right-2.5 top-2.5 rounded-md border border-white/40 bg-black/55 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-md">
                              {res.isPaid && res.priceUsd
                                ? `$${res.priceUsd.toFixed(2)}`
                                : res.mcVersions[0] || 'ALL'}
                            </span>
                          </div>

                          <div className="flex flex-1 flex-col p-3.5">
                            <h3 className="font-display text-sm font-bold text-white group-hover:text-sky-300 line-clamp-1">
                              {res.title}
                            </h3>
                            <p className="mt-1 text-xs text-blue-100/75 line-clamp-2">
                              {res.tagline}
                            </p>
                            <div className="mt-auto pt-3 flex items-center justify-between border-t border-white/35 text-[11px] text-blue-100/80">
                              <div className="flex items-center gap-3 font-mono tabular-nums">
                                <span className="inline-flex items-center gap-1">
                                  <Download className="h-3 w-3 text-sky-300" />
                                  {res.downloads}
                                </span>
                                <span className="inline-flex items-center gap-1 text-amber-300">
                                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                  {res.rating.toFixed(1)}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onShareResource(res);
                                  }}
                                  title="Copy shareable link for a friend"
                                  className="rounded-md border border-white/35 bg-white/[0.06] p-1 text-sky-200 hover:bg-white/[0.15]"
                                >
                                  <Share2 className="h-3 w-3" />
                                </button>
                                <span className="inline-flex items-center gap-1 font-semibold text-white group-hover:text-sky-300">
                                  View
                                  <ArrowRight className="h-3 w-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </article>
                      </RevealOnScroll>
                    ))}
                  </div>
                </section>
              </RevealOnScroll>
            ),
        )}

        {/* Uploaded YouTube Video Showcases */}
        <section id="videos" className="space-y-4">
          <RevealOnScroll direction="up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Video className="h-5 w-5 text-sky-300" />
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  {homepage.videosHeading}
                </h2>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onGoToAdmin}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/[0.1] px-3 py-1.5 text-xs font-semibold text-amber-200"
                >
                  <Video className="h-3.5 w-3.5" />
                  Manage Videos
                </button>
              )}
            </div>
          </RevealOnScroll>

          <div className="grid gap-4 md:grid-cols-3">
            {videos.map((video, idx) => {
              const parsed = parseYoutubeUrl(video.youtubeUrl);
              return (
                <RevealOnScroll key={video.id} direction="up" delayMs={idx * 70}>
                  <article className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveVideo(video)}
                      className="relative aspect-video w-full overflow-hidden border-b border-white/35 bg-black/30 text-left"
                    >
                      {parsed ? (
                        <img
                          src={parsed.thumbnailUrl}
                          alt={video.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-blue-950/30 text-sky-300">
                          <Video className="h-10 w-10" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute left-3 top-3">
                        <CategoryBadge category={video.category} />
                      </div>
                      {video.duration && (
                        <span className="absolute bottom-2.5 right-3 rounded-md border border-white/35 bg-black/60 px-2 py-0.5 font-mono text-[11px] text-white">
                          {video.duration}
                        </span>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-sky-500/35 text-white backdrop-blur-md transition-transform group-hover:scale-110 group-hover:bg-sky-400 group-hover:text-slate-950">
                          <Play className="h-5 w-5 fill-current ml-0.5" />
                        </span>
                      </div>
                    </button>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-display text-sm font-bold text-white group-hover:text-sky-300 line-clamp-1">
                        {video.title}
                      </h3>
                      <p className="mt-1 text-xs text-blue-100/80 line-clamp-2">
                        {video.description}
                      </p>
                    </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        {/* "From the community" List Rows (Matching Video!) */}
        {homepage.testimonials.length > 0 && (
          <RevealOnScroll direction="up">
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    From the community
                  </h2>
                  <p className="text-xs text-blue-100/70">Recent server owner reviews & discussions</p>
                </div>
                <a
                  href={branding.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-100 hover:text-sky-300"
                >
                  <span>Visit community</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="space-y-2">
                {homepage.testimonials.map((rev) => (
                  <a
                    key={rev.id}
                    href={branding.discordUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card group flex items-center justify-between gap-4 rounded-xl px-4 py-3 transition-all hover:border-sky-300/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MessageSquare className="h-4 w-4 shrink-0 text-sky-300" />
                      <div className="min-w-0">
                        <div className="truncate text-xs sm:text-sm font-semibold text-white group-hover:text-sky-200">
                          “{rev.quote}”
                        </div>
                        <div className="text-[11px] text-blue-200/70">
                          {rev.server} · {rev.name}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-blue-100/70 group-hover:translate-x-0.5 group-hover:text-sky-300 transition-all" />
                  </a>
                ))}
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* FAQ Accordion */}
        {homepage.faqs.length > 0 && (
          <RevealOnScroll direction="up">
            <section id="faq" className="space-y-3">
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                {homepage.faqHeading}
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {homepage.faqs.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.id} className="glass-card overflow-hidden rounded-2xl">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                      >
                        <span className="font-display text-xs sm:text-sm font-semibold text-white">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-sky-300 transition-transform duration-300 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="animate-fade-up border-t border-white/35 px-4 py-3 text-xs leading-relaxed text-blue-100/85">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </RevealOnScroll>
        )}

        {/* "Before you download" 4-Column Info Strip (Exact Video Layout!) */}
        <RevealOnScroll direction="up">
          <section className="space-y-4">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Before you download
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: 'Resource details',
                  desc: 'Find version information, dependencies and install notes on resource pages.',
                  action: 'View details',
                  Icon: Info,
                  onClick: () => handleCategoryNavigate('All'),
                },
                {
                  title: 'Downloads & access',
                  desc: 'Browse free community packs and premium server setups once signed in.',
                  action: 'Open storefront',
                  Icon: Download,
                  onClick: () => handleCategoryNavigate('All'),
                },
                {
                  title: 'Video showcases',
                  desc: 'Preview YouTube demonstrations before installing plugins or maps.',
                  action: 'Watch videos',
                  Icon: FileCheck2,
                  onClick: () =>
                    document.getElementById('videos')?.scrollIntoView({ behavior: 'smooth' }),
                },
                {
                  title: 'Discord support',
                  desc: 'Join our Discord community for setup support and release updates.',
                  action: 'Join Discord',
                  Icon: ShieldCheck,
                  href: branding.discordUrl,
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="glass-card flex flex-col justify-between rounded-2xl p-4 space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-white">
                      <card.Icon className="h-4 w-4 text-sky-300" />
                      <h3 className="font-display text-sm font-bold">{card.title}</h3>
                    </div>
                    <p className="text-xs leading-relaxed text-blue-100/75">
                      {card.desc}
                    </p>
                  </div>
                  {'href' in card && card.href ? (
                    <a
                      href={card.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-white"
                    >
                      <span>{card.action}</span>
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={card.onClick}
                      className="inline-flex items-center gap-1 text-left text-xs font-semibold text-sky-300 hover:text-white"
                    >
                      <span>{card.action}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </RevealOnScroll>
      </main>

      {/* Structured 4-Column Footer (Matching Video!) */}
      <footer className="border-t border-white/35 bg-[#050b24]/[0.05] backdrop-blur-xl py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {/* Col 1: Brand */}
            <div className="space-y-3">
              <BrandLogo
                brandName={branding.brandName}
                brandAccent={branding.brandAccent}
                tagline={branding.tagline}
                logoUrl={branding.logoUrl}
              />
              <p className="text-blue-100/75 leading-relaxed">
                Minecraft Setups, Plugins, Maps, Configs, and Skripts from {branding.brandName}{' '}
                {branding.brandAccent}.
              </p>
            </div>

            {/* Col 2: Quick Links */}
            <div className="space-y-2.5">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Quick Links
              </h4>
              <ul className="space-y-1.5 text-blue-100/75">
                <li>
                  <a href="#top" className="hover:text-white">Home</a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryNavigate('All')}
                    className="hover:text-white"
                  >
                    Downloads
                  </button>
                </li>
                <li>
                  <a href="#videos" className="hover:text-white">Videos</a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white">FAQ</a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('signin')}
                    className="hover:text-white"
                  >
                    Sign In
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Resource Categories */}
            <div className="space-y-2.5">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Resource Categories
              </h4>
              <ul className="space-y-1.5 text-blue-100/75">
                {homepage.categories.map((c) => (
                  <li key={c.category}>
                    <button
                      type="button"
                      onClick={() => handleCategoryNavigate(c.category)}
                      className="hover:text-white"
                    >
                      Minecraft {c.category}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Col 4: Community */}
            <div className="space-y-3">
              <h4 className="font-display text-xs font-bold uppercase tracking-wider text-white">
                Community
              </h4>
              <div className="flex items-center gap-2">
                <a
                  href={branding.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Join Discord"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/35 bg-[#5865F2]/30 text-white hover:bg-[#5865F2]"
                >
                  <DiscordIcon className="h-4 w-4" />
                </a>
                <a
                  href="#videos"
                  aria-label="YouTube Showcases"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/35 bg-white/[0.06] text-white hover:bg-white/[0.14]"
                >
                  <Video className="h-4 w-4" />
                </a>
              </div>
              <p className="text-[11px] text-blue-100/70">
                © 2026 {branding.brandName} {branding.brandAccent}. {branding.footerNote}.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* YouTube Theater Preview Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setActiveVideo(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-strong animate-modal-in w-full max-w-3xl overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/35 px-5 py-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <CategoryBadge category={activeVideo.category} />
                <h3 className="font-display truncate text-sm sm:text-base font-bold text-white">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="rounded-xl border border-white/35 bg-white/[0.06] p-2 text-white hover:bg-white/[0.15]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {activeParsedVideo ? (
                <iframe
                  src={activeParsedVideo.embedUrl}
                  title={activeVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-blue-100">
                  Invalid YouTube URL
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/35 px-5 py-3.5 text-xs">
              <p className="text-blue-100/85 max-w-xl">{activeVideo.description}</p>
              {activeParsedVideo && (
                <a
                  href={activeParsedVideo.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.06] px-3 py-1.5 font-semibold text-sky-200 hover:bg-white/[0.14]"
                >
                  <span>Open on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
