import {
  Home,
  LogIn,
  LogOut,
  Search,
  ShieldCheck,
  User as UserIcon,
  UserPlus,
  X,
} from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { AuthUser } from '../types/auth';
import { ROLE_BADGE_CLASSES, roleService } from '../services/roleService';
import type { SiteConfig } from '../types/cms';
import {
  RESOURCE_CATEGORIES,
  type CategoryFilter,
} from '../types/resource';
import { BrandLogo } from './BrandLogo';
import { DiscordIcon } from './DiscordIcon';

interface NavbarProps {
  activeCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  categoryCounts: Record<CategoryFilter, number>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  currentUser: AuthUser | null;
  branding: SiteConfig['branding'];
  onGoToAdminPage: () => void;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onSignOut: () => void;
  onGoHome: () => void;
}

const ALL_TABS: CategoryFilter[] = ['All', ...RESOURCE_CATEGORIES];

export function Navbar({
  activeCategory,
  onCategoryChange,
  categoryCounts,
  searchQuery,
  onSearchChange,
  currentUser,
  branding,
  onGoToAdminPage,
  onOpenAuth,
  onSignOut,
  onGoHome,
}: NavbarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === 'k'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isAdminUser = roleService.getPermissionsForUser(currentUser).accessAdmin;
  const userRoleDef = currentUser ? roleService.getRoleById(currentUser.role) : null;

  return (
    <header className="sticky top-0 z-30 border-b border-white/35 bg-[#050b24]/[0.05] backdrop-blur-xl shadow-[0_8px_32px_rgba(2,6,23,0.45)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top Bar */}
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            className="group shrink-0"
          >
            <BrandLogo
              brandName={branding.brandName}
              brandAccent={branding.brandAccent}
              tagline={branding.tagline}
              logoUrl={branding.logoUrl}
            />
          </button>

          {/* Storefront Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/70" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search setups, plugins, configs, authors..."
                className="glass-input w-full rounded-xl py-2 pl-9 pr-14 text-sm text-white placeholder-blue-200/50 outline-none transition-all"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-blue-200/70 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-white/35 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-blue-200/70">
                  Ctrl K
                </kbd>
              )}
            </div>
          </div>

          {/* Right Controls: Home + Discord + Optional Admin Page Jump + Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onGoHome}
              title="Back to Homepage"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-2.5 py-2 text-xs font-medium text-blue-100 backdrop-blur-md transition-colors hover:border-sky-300/40 hover:bg-blue-400/[0.12] hover:text-white"
            >
              <Home className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Home</span>
            </button>

            <a
              href={branding.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Join CraftCore Discord"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-[#5865F2]/20 px-2.5 py-2 text-xs font-semibold text-indigo-100 backdrop-blur-md transition-colors hover:bg-[#5865F2]/35"
            >
              <DiscordIcon className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Discord</span>
            </a>

            {isAdminUser && (
              <button
                type="button"
                onClick={onGoToAdminPage}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/50 bg-amber-500/[0.12] px-3 py-2 text-xs font-semibold text-amber-200 backdrop-blur-md transition-colors hover:bg-amber-500/25"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin Page</span>
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="hidden lg:flex items-center gap-2 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 backdrop-blur-md">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={currentUser.username}
                      className="h-4 w-4 rounded-full object-cover"
                    />
                  ) : isAdminUser ? (
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
                  ) : (
                    <UserIcon className="h-3.5 w-3.5 text-sky-300" />
                  )}
                  <span className="text-xs font-semibold text-white">
                    {currentUser.username}
                  </span>
                  {userRoleDef && (
                    <span
                      className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase ${ROLE_BADGE_CLASSES[userRoleDef.badgeColor]}`}
                    >
                      {userRoleDef.name}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign out"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-medium text-blue-100 backdrop-blur-md transition-colors hover:border-rose-400/45 hover:bg-rose-500/15 hover:text-rose-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-blue-400/[0.12]"
                >
                  <LogIn className="h-3.5 w-3.5 text-sky-300" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.35)] transition-all hover:brightness-110"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Storefront Mobile Search + Category Tabs */}
        <div className="pb-2.5 md:hidden">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-200/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search setups, plugins, maps..."
              className="glass-input w-full rounded-xl py-2 pl-9 pr-9 text-sm text-white placeholder-blue-200/50 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-blue-200/70 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <nav
          aria-label="Resource categories"
          className="-mb-px flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none"
        >
          {ALL_TABS.map((tab) => {
            const isActive = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onCategoryChange(tab)}
                className={`group relative flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-sky-300'
                    : 'text-blue-100/70 hover:text-white'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    isActive
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                      : 'bg-white/[0.05] text-blue-100/70 group-hover:text-white'
                  }`}
                >
                  {categoryCounts[tab] ?? 0}
                </span>
                {isActive && (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 shadow-[0_0_12px_rgba(56,189,248,0.85)]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
