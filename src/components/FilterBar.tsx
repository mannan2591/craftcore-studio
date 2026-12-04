import {
  ArrowUpDown,
  Download,
  Filter,
  RotateCcw,
  Sparkles,
  Tag,
} from 'lucide-react';
import type { SiteConfig } from '../types/cms';
import {
  MINECRAFT_VERSIONS,
  type CategoryFilter,
  type MinecraftVersion,
  type PriceFilter,
  type SortOption,
} from '../types/resource';

interface FilterBarProps {
  activeCategory: CategoryFilter;
  mcVersionFilter: 'all' | MinecraftVersion;
  onMcVersionChange: (value: 'all' | MinecraftVersion) => void;
  priceFilter: PriceFilter;
  onPriceChange: (value: PriceFilter) => void;
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  totalMatching: number;
  totalResources: number;
  totalDownloadsLabel: string;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  storefrontCopy: SiteConfig['storefront'];
}

export function FilterBar({
  activeCategory,
  mcVersionFilter,
  onMcVersionChange,
  priceFilter,
  onPriceChange,
  sortBy,
  onSortChange,
  totalMatching,
  totalResources,
  totalDownloadsLabel,
  hasActiveFilters,
  onResetFilters,
  storefrontCopy,
}: FilterBarProps) {
  return (
    <section className="animate-fade-up mb-6 space-y-4">
      {/* 95% Transparent Glass Hero Banner */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="animate-aura pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="animate-aura pointer-events-none absolute -right-12 -bottom-12 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-blue-500/[0.08] px-3 py-1 text-[11px] font-semibold tracking-wide text-sky-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              {storefrontCopy.heroBadge}
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
              {activeCategory === 'All'
                ? storefrontCopy.heroTitle
                : `${activeCategory} Collection`}
            </h1>
            <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
              {storefrontCopy.heroSubtitle}
            </p>
          </div>

          {/* 95% Transparent Metric Boxes */}
          <div className="grid grid-cols-2 gap-3 shrink-0 sm:flex sm:items-center">
            <div className="rounded-2xl border border-white/35 bg-white/[0.05] px-5 py-3.5 backdrop-blur-md">
              <div className="text-[11px] font-medium uppercase tracking-wider text-blue-200/75">
                Available Packs
              </div>
              <div className="font-display mt-0.5 text-2xl font-bold tabular-nums text-white">
                {totalResources}
              </div>
            </div>
            <div className="rounded-2xl border border-sky-400/30 bg-blue-500/[0.06] px-5 py-3.5 backdrop-blur-md">
              <div className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wider text-sky-200/85">
                <Download className="h-3 w-3" />
                Downloads
              </div>
              <div className="font-display mt-0.5 text-2xl font-bold tabular-nums text-sky-300">
                {totalDownloadsLabel}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 95% Transparent Filter & Sort Bar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* MC Version Filter */}
          <div className="glass-input flex items-center gap-2 rounded-xl px-3 py-1.5">
            <Filter className="h-3.5 w-3.5 text-sky-300 shrink-0" />
            <label htmlFor="mc-version-select" className="text-xs text-blue-200/75">
              MC:
            </label>
            <select
              id="mc-version-select"
              value={mcVersionFilter}
              onChange={(e) =>
                onMcVersionChange(e.target.value as 'all' | MinecraftVersion)
              }
              className="bg-transparent text-xs font-medium text-white outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#09122e]">
                All Versions
              </option>
              {MINECRAFT_VERSIONS.map((ver) => (
                <option key={ver} value={ver} className="bg-[#09122e]">
                  {ver}
                </option>
              ))}
            </select>
          </div>

          {/* Price / Access Glass Pills */}
          <div className="flex items-center gap-1 rounded-xl border border-white/35 bg-white/[0.04] p-1 backdrop-blur-md">
            <Tag className="ml-1.5 mr-1 h-3.5 w-3.5 text-blue-200/70" />
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'free', label: 'Free' },
                { id: 'paid', label: 'Premium' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPriceChange(opt.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  priceFilter === opt.id
                    ? opt.id === 'paid'
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                      : 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                    : 'text-blue-100/70 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 text-xs text-white transition-colors hover:bg-white/[0.12]"
            >
              <RotateCcw className="h-3 w-3" />
              Clear filters
            </button>
          )}
        </div>

        {/* Right: Results count + Sort */}
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs text-blue-100/75">
            Showing <strong className="text-white">{totalMatching}</strong>{' '}
            {totalMatching === 1 ? 'resource' : 'resources'}
          </span>

          <div className="glass-input flex items-center gap-2 rounded-xl px-3 py-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-sky-300 shrink-0" />
            <label htmlFor="sort-select" className="text-xs text-blue-200/75">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="bg-transparent text-xs font-medium text-white outline-none cursor-pointer"
            >
              <option value="newest" className="bg-[#09122e]">
                Newest
              </option>
              <option value="most_downloaded" className="bg-[#09122e]">
                Most Downloaded
              </option>
              <option value="top_rated" className="bg-[#09122e]">
                Top Rated
              </option>
            </select>
          </div>
        </div>
      </div>
    </section>
  );
}
