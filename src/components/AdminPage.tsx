import {
  BarChart3,
  Box,
  Crown,
  Database,
  Download,
  Edit3,
  Eye,
  FileArchive,
  FileEdit,
  Home,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquareQuote,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Trash2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { formatCompactNumber } from '../services/resourceService';
import {
  isOwnerAccount,
  ROLE_BADGE_CLASSES,
  roleService,
} from '../services/roleService';
import type { AuthUser, RoleState } from '../types/auth';
import type { SiteConfig } from '../types/cms';
import {
  RESOURCE_CATEGORIES,
  type CategoryFilter,
  type PriceFilter,
  type Resource,
  type ResourceCategory,
  type SortOption,
} from '../types/resource';
import type { ShowcaseVideo, ShowcaseVideoInput } from '../types/video';
import { parseYoutubeUrl } from '../utils/youtube';
import {
  HomepageCmsEditor,
  ReviewsFaqEditor,
  ThemeBrandingEditor,
} from './AdminCmsEditors';
import { AdminRolesEditor } from './AdminRolesEditor';
import { BrandLogo } from './BrandLogo';
import { CategoryBadge } from './CategoryBadge';

type AdminTabId =
  | 'overview'
  | 'resources'
  | 'videos'
  | 'homepage'
  | 'reviews_faq'
  | 'theme'
  | 'roles';

interface AdminPageProps {
  currentUser: AuthUser;
  resources: Resource[];
  videos: ShowcaseVideo[];
  siteConfig: SiteConfig;
  roleState: RoleState;
  onRoleStateChange: (next: RoleState, notice: string) => void;
  onUpdateConfig: (next: SiteConfig) => void;
  onResetAllCms: () => void;
  onOpenUpload: () => void;
  onEditResource: (resource: Resource) => void;
  onDeleteResource: (resource: Resource) => void;
  onPreviewResource: (resource: Resource) => void;
  onShareResource: (resource: Resource) => void;
  onLoadSamples: () => void;
  onClearCatalog: () => void;
  onAddVideo: (input: ShowcaseVideoInput) => void;
  onDeleteVideo: (id: string) => void;
  onResetVideos: () => void;
  onGoHome: () => void;
  onGoStorefront: () => void;
  onSignOut: () => void;
}

const ADMIN_CATEGORIES: CategoryFilter[] = ['All', ...RESOURCE_CATEGORIES];

const SIDEBAR_TABS: Array<{
  id: AdminTabId;
  label: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', Icon: LayoutDashboard },
  { id: 'resources', label: 'Catalog Resources', Icon: Layers },
  { id: 'videos', label: 'YouTube Videos', Icon: Video },
  { id: 'homepage', label: 'Site Text & CMS', Icon: FileEdit },
  { id: 'reviews_faq', label: 'Reviews & FAQ', Icon: MessageSquareQuote },
  { id: 'theme', label: 'Theme & Branding', Icon: Palette },
  { id: 'roles', label: 'Roles & Access', Icon: Users },
];

function PermissionLockedCard({ sectionLabel }: { sectionLabel: string }) {
  return (
    <div className="glass-panel animate-fade-up flex flex-col items-center justify-center rounded-2xl p-10 text-center">
      <Lock className="mb-3 h-7 w-7 text-rose-300" />
      <h2 className="font-display text-base font-bold text-white">
        {sectionLabel} Restricted
      </h2>
      <p className="mt-1 max-w-md text-xs text-blue-100/75">
        Your current role does not have permission to edit {sectionLabel.toLowerCase()}. Ask{' '}
        <span className="font-mono text-amber-200">mannanmelody@gmail.com</span> to enable this permission.
      </p>
    </div>
  );
}

export function AdminPage({
  currentUser,
  resources,
  videos,
  siteConfig,
  roleState,
  onRoleStateChange,
  onUpdateConfig,
  onResetAllCms,
  onOpenUpload,
  onEditResource,
  onDeleteResource,
  onPreviewResource,
  onShareResource,
  onLoadSamples,
  onClearCatalog,
  onAddVideo,
  onDeleteVideo,
  onResetVideos,
  onGoHome,
  onGoStorefront,
  onSignOut,
}: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');

  const [adminSearch, setAdminSearch] = useState('');
  const [adminCategory, setAdminCategory] = useState<CategoryFilter>('All');
  const [adminPrice, setAdminPrice] = useState<PriceFilter>('all');
  const [adminSort, setAdminSort] = useState<SortOption>('newest');

  const [vidTitle, setVidTitle] = useState('');
  const [vidCategory, setVidCategory] = useState<ResourceCategory>('Setups');
  const [vidUrl, setVidUrl] = useState('');
  const [vidDuration, setVidDuration] = useState('04:30');
  const [vidDesc, setVidDesc] = useState('');
  const [vidError, setVidError] = useState('');

  const permissions = roleService.getPermissionsForUser(currentUser);
  const currentRoleDef = roleService.getRoleById(currentUser.role);
  const isOwner = isOwnerAccount(currentUser.email);
  const canSeeRoles = isOwner && permissions.manageRoles;
  const visibleTabs = useMemo(
    () => SIDEBAR_TABS.filter((tab) => tab.id !== 'roles' || canSeeRoles),
    [canSeeRoles],
  );
  const safeActiveTab: AdminTabId =
    activeTab === 'roles' && !canSeeRoles ? 'overview' : activeTab;

  const stats = useMemo(() => {
    const totalDownloads = resources.reduce((sum, r) => sum + r.downloads, 0);
    const paidCount = resources.filter((r) => r.isPaid).length;
    const freeCount = resources.length - paidCount;
    const customUploadsCount = resources.filter((r) => Boolean(r.storedFileId)).length;
    const topResource = [...resources].sort((a, b) => b.downloads - a.downloads)[0];
    const byCategory = RESOURCE_CATEGORIES.map((cat) => ({
      category: cat,
      count: resources.filter((r) => r.category === cat).length,
    }));
    return {
      totalDownloads,
      paidCount,
      freeCount,
      customUploadsCount,
      topResource,
      byCategory,
    };
  }, [resources]);

  const filteredRows = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    const list = resources.filter((item) => {
      if (adminCategory !== 'All' && item.category !== adminCategory) return false;
      if (adminPrice === 'free' && item.isPaid) return false;
      if (adminPrice === 'paid' && !item.isPaid) return false;
      if (q) {
        const text = `${item.title} ${item.author} ${item.fileName} ${item.category} ${item.version}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (adminSort === 'most_downloaded') return b.downloads - a.downloads;
      if (adminSort === 'top_rated') return b.rating - a.rating;
      return (
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
      );
    });
  }, [resources, adminSearch, adminCategory, adminPrice, adminSort]);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ resources, videos, siteConfig }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `craftcore-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleVideoSubmit = (e: FormEvent) => {
    e.preventDefault();
    setVidError('');
    const parsed = parseYoutubeUrl(vidUrl);
    if (!parsed) {
      setVidError('Please enter a valid YouTube link (watch?v=, youtu.be/, or shorts/).');
      return;
    }
    if (!vidTitle.trim()) {
      setVidError('Please enter a video title.');
      return;
    }
    onAddVideo({
      title: vidTitle.trim(),
      category: vidCategory,
      youtubeUrl: parsed.watchUrl,
      duration: vidDuration.trim() || '03:00',
      description: vidDesc.trim() || 'Uploaded via CraftCore Admin Console.',
    });
    setVidTitle('');
    setVidUrl('');
    setVidDesc('');
  };

  const freePct =
    resources.length > 0 ? Math.round((stats.freeCount / resources.length) * 100) : 100;

  return (
    <div className="bg-craft-glass-canvas relative z-10 min-h-screen text-slate-100 flex flex-col lg:flex-row">
      {/* Standalone Admin Left Sidebar */}
      <aside className="border-b border-white/35 bg-[#050b24]/[0.05] backdrop-blur-xl lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:sticky lg:top-0 lg:h-screen flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <BrandLogo
              isAdmin
              brandName={siteConfig.branding.brandName}
              brandAccent={siteConfig.branding.brandAccent}
              logoUrl={siteConfig.branding.logoUrl}
              subtitle="Admin Page • #/admin"
            />
          </div>

          <div className="rounded-xl border border-amber-400/45 bg-amber-500/[0.08] px-3 py-2 text-xs">
            <div className="flex items-center justify-between gap-2 font-semibold text-amber-200">
              <div className="flex items-center gap-2 min-w-0">
                {isOwner ? (
                  <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                ) : (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                )}
                <span className="truncate">{currentUser.username}</span>
              </div>
              <span
                className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase ${ROLE_BADGE_CLASSES[currentRoleDef.badgeColor]}`}
              >
                {currentRoleDef.name}
              </span>
            </div>
            <div className="mt-0.5 truncate font-mono text-[10px] text-blue-100/75">
              {currentUser.email}
            </div>
          </div>

          {/* Sidebar Nav */}
          <nav
            aria-label="Admin sections"
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
          >
            {visibleTabs.map(({ id, label, Icon }) => {
              const active = safeActiveTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border border-white/55 bg-white/[0.12] text-white shadow-[0_0_20px_rgba(56,189,248,0.22)]'
                      : 'border border-transparent text-blue-100/75 hover:border-white/30 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-sky-300' : ''}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Actions */}
        <div className="hidden lg:space-y-2 lg:block pt-4 border-t border-white/35">
          <button
            type="button"
            onClick={onGoHome}
            className="flex w-full items-center gap-2 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <Home className="h-3.5 w-3.5 text-sky-300" />
            View Live Homepage
          </button>
          <button
            type="button"
            onClick={onGoStorefront}
            className="flex w-full items-center gap-2 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <Store className="h-3.5 w-3.5 text-indigo-300" />
            View User Storefront
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Dedicated Admin Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Admin Top Command Bar */}
        <header className="sticky top-0 z-20 border-b border-white/35 bg-[#050b24]/[0.05] backdrop-blur-xl px-4 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Standalone Admin Control Page • #/admin</span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                {visibleTabs.find((t) => t.id === safeActiveTab)?.label}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
              >
                <Database className="h-3.5 w-3.5 text-sky-300" />
                <span className="hidden sm:inline">Backup JSON</span>
              </button>

              {permissions.manageResources && (
                <button
                  type="button"
                  onClick={onOpenUpload}
                  className="glass-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.4)] transition-all hover:-translate-y-0.5"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  <span>Publish Resource</span>
                </button>
              )}

              <div className="flex items-center gap-1.5 lg:hidden">
                <button
                  type="button"
                  onClick={onGoHome}
                  title="Homepage"
                  className="rounded-xl border border-white/35 bg-white/[0.05] p-2 text-white"
                >
                  <Home className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Sign Out"
                  className="rounded-xl border border-rose-400/40 bg-rose-500/15 p-2 text-rose-200"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Active Admin Tab Content */}
        <main className="flex-1 p-4 sm:p-8 space-y-6">
          {safeActiveTab === 'overview' && (
            <div className="space-y-6 animate-fade-up">
              {/* 4 KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="glass-card rounded-2xl p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-blue-200/75">
                      Published Items
                    </span>
                    <Layers className="h-4 w-4 text-sky-300" />
                  </div>
                  <div className="font-display text-3xl font-bold tabular-nums text-white">
                    {resources.length}
                  </div>
                  <p className="mt-1.5 text-xs text-blue-100/75">
                    <span className="font-mono text-sky-300">{stats.customUploadsCount}</span> custom
                    files in IndexedDB
                  </p>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-blue-200/75">
                      Total Downloads
                    </span>
                    <Download className="h-4 w-4 text-sky-300" />
                  </div>
                  <div className="font-display text-3xl font-bold tabular-nums text-sky-300">
                    {stats.totalDownloads.toLocaleString()}
                  </div>
                  <p className="mt-1.5 truncate text-xs text-blue-100/75">
                    Top: <span className="text-white">{stats.topResource?.title ?? '—'}</span>
                  </p>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-blue-200/75">
                      Storefront Mix
                    </span>
                    <Box className="h-4 w-4 text-amber-300" />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-2xl font-bold text-white">
                      {stats.freeCount} Free
                    </span>
                    <span className="text-xs text-blue-200/60">/</span>
                    <span className="font-display text-xl font-bold text-amber-300">
                      {stats.paidCount} Paid
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400"
                      style={{ width: `${freePct}%` }}
                    />
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-medium uppercase tracking-wider text-blue-200/75">
                      By Category
                    </span>
                    <BarChart3 className="h-4 w-4 text-indigo-300" />
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 pt-1 text-center">
                    {stats.byCategory.map((entry) => {
                      const pct =
                        resources.length > 0
                          ? Math.max(12, Math.round((entry.count / resources.length) * 100))
                          : 0;
                      return (
                        <div
                          key={entry.category}
                          className="rounded-lg border border-white/35 bg-white/[0.04] py-1.5 px-1"
                        >
                          <div className="font-mono text-sm font-bold tabular-nums text-white">
                            {entry.count}
                          </div>
                          <div className="truncate text-[9px] uppercase text-blue-100/75">
                            {entry.category.slice(0, -1)}
                          </div>
                          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Admin Control Shortcuts */}
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-white">
                  Quick Studio Actions — Everything Is Editable
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('resources')}
                    className="glass-card rounded-xl p-4 text-left transition-all hover:-translate-y-0.5"
                  >
                    <Layers className="mb-2 h-5 w-5 text-sky-300" />
                    <div className="font-display text-sm font-bold text-white">
                      Manage Catalog ({resources.length})
                    </div>
                    <p className="mt-1 text-xs text-blue-100/75">
                      Upload, edit, or delete Setups, Plugins, Maps, Configs & Skripts.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('videos')}
                    className="glass-card rounded-xl p-4 text-left transition-all hover:-translate-y-0.5"
                  >
                    <Video className="mb-2 h-5 w-5 text-rose-300" />
                    <div className="font-display text-sm font-bold text-white">
                      YouTube Videos ({videos.length})
                    </div>
                    <p className="mt-1 text-xs text-blue-100/75">
                      Add or remove YouTube showcase walkthroughs on the Homepage.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('homepage')}
                    className="glass-card rounded-xl p-4 text-left transition-all hover:-translate-y-0.5"
                  >
                    <FileEdit className="mb-2 h-5 w-5 text-amber-300" />
                    <div className="font-display text-sm font-bold text-white">
                      Edit All Site Text
                    </div>
                    <p className="mt-1 text-xs text-blue-100/75">
                      Change headlines, category copy, features, stats & Discord CTA.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('theme')}
                    className="glass-card rounded-xl p-4 text-left transition-all hover:-translate-y-0.5"
                  >
                    <Palette className="mb-2 h-5 w-5 text-indigo-300" />
                    <div className="font-display text-sm font-bold text-white">
                      Theme, Logo & BG
                    </div>
                    <p className="mt-1 text-xs text-blue-100/75">
                      Swap background image, logo, glass transparency, and outlines.
                    </p>
                  </button>
                </div>
              </div>
            </div>
          )}

          {safeActiveTab === 'resources' &&
            (!permissions.manageResources ? (
              <PermissionLockedCard sectionLabel="Catalog Resources" />
            ) : (
              <section className="glass-panel animate-fade-up rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {ADMIN_CATEGORIES.map((cat) => {
                    const active = adminCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setAdminCategory(cat)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200'
                            : 'border border-white/35 bg-white/[0.03] text-blue-100/75 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onLoadSamples}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/[0.1] px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Load Samples
                  </button>
                  {resources.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearCatalog}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/45 bg-rose-500/[0.1] px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear All (0)
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-blue-200/70" />
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Filter inventory..."
                    className="glass-input w-full rounded-xl py-1.5 pl-8 pr-8 text-xs text-white placeholder-blue-200/45 outline-none"
                  />
                  {adminSearch && (
                    <button
                      type="button"
                      onClick={() => setAdminSearch('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-200/70 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <select
                  aria-label="Filter by pricing"
                  value={adminPrice}
                  onChange={(e) => setAdminPrice(e.target.value as PriceFilter)}
                  className="glass-input rounded-xl px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
                >
                  <option value="all" className="bg-[#09122e]">All Pricing</option>
                  <option value="free" className="bg-[#09122e]">Free Only</option>
                  <option value="paid" className="bg-[#09122e]">Paid Only</option>
                </select>

                <select
                  aria-label="Sort inventory"
                  value={adminSort}
                  onChange={(e) => setAdminSort(e.target.value as SortOption)}
                  className="glass-input rounded-xl px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
                >
                  <option value="newest" className="bg-[#09122e]">Newest Updated</option>
                  <option value="most_downloaded" className="bg-[#09122e]">Most Downloaded</option>
                  <option value="top_rated" className="bg-[#09122e]">Top Rated</option>
                </select>
              </div>

              <div className="hidden md:block overflow-x-auto rounded-xl border border-white/35 bg-white/[0.03] backdrop-blur-md">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/35 bg-white/[0.04] text-[11px] font-semibold uppercase tracking-wider text-blue-200/75">
                      <th className="px-4 py-3">Resource</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Package</th>
                      <th className="px-4 py-3">MC Versions</th>
                      <th className="px-4 py-3">Access</th>
                      <th className="px-4 py-3">Stats</th>
                      <th className="px-4 py-3 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.12] text-xs">
                    {filteredRows.map((item) => (
                      <tr key={item.id} className="transition-colors hover:bg-white/[0.05]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.thumbnailUrl}
                              alt={item.title}
                              className="h-11 w-20 shrink-0 rounded-lg border border-white/35 object-cover"
                            />
                            <div className="min-w-0">
                              <div className="font-display font-bold text-white truncate max-w-[230px]">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-blue-100/70">
                                by {item.author} • {item.version}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <CategoryBadge category={item.category} />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] text-white">
                            <FileArchive className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                            <span className="truncate max-w-[140px]">{item.fileName}</span>
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] text-blue-200/75">
                            {item.fileSize}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1 max-w-[150px]">
                            {item.mcVersions.map((ver) => (
                              <span
                                key={ver}
                                className="rounded border border-white/35 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-blue-100"
                              >
                                {ver}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {item.isPaid && item.priceUsd ? (
                            <span className="rounded-md border border-amber-400/40 bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                              ${item.priceUsd.toFixed(2)}
                            </span>
                          ) : (
                            <span className="rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-200">
                              Free
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          <div className="text-sky-300">
                            {formatCompactNumber(item.downloads)} dl
                          </div>
                          <div className="flex items-center gap-1 text-amber-300">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            {item.rating.toFixed(1)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onShareResource(item)}
                              title="Copy shareable buy/download link"
                              className="rounded-lg border border-white/35 bg-white/[0.05] p-2 text-sky-200 hover:bg-white/[0.14]"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onPreviewResource(item)}
                              title="Preview resource"
                              className="rounded-lg border border-white/35 bg-white/[0.05] p-2 text-blue-100 hover:bg-white/[0.14]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditResource(item)}
                              title="Edit resource"
                              className="rounded-lg border border-sky-400/40 bg-sky-500/[0.12] p-2 text-sky-200 hover:bg-sky-500/25"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteResource(item)}
                              title="Delete resource"
                              className="rounded-lg border border-rose-400/40 bg-rose-500/[0.12] p-2 text-rose-200 hover:bg-rose-500/25"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredRows.length === 0 && (
                  <div className="py-12 px-4 text-center space-y-3">
                    <p className="text-sm text-blue-100/80">
                      {resources.length === 0
                        ? 'Catalog starts at zero — publish your first resource or load starter samples.'
                        : 'No catalog entries match your current filter.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {filteredRows.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/35 bg-white/[0.04] p-3.5 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="h-12 w-20 shrink-0 rounded-lg border border-white/35 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-sm font-bold text-white truncate">
                          {item.title}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <CategoryBadge category={item.category} />
                          <span className="font-mono text-[11px] text-blue-100/75">
                            {item.version} • {item.fileSize}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/35 pt-2.5">
                      <span className="font-mono text-xs text-sky-300">
                        {formatCompactNumber(item.downloads)}{' '}
                        {item.downloads === 1 ? 'download' : 'downloads'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onShareResource(item)}
                          title="Copy share link"
                          className="rounded-lg border border-white/35 bg-white/5 px-2.5 py-1.5 text-xs text-sky-200"
                        >
                          Share
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreviewResource(item)}
                          className="rounded-lg border border-white/35 bg-white/5 px-2.5 py-1.5 text-xs text-white"
                        >
                          Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditResource(item)}
                          className="rounded-lg border border-sky-400/40 bg-sky-500/20 px-2.5 py-1.5 text-xs text-sky-200"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteResource(item)}
                          className="rounded-lg border border-rose-400/40 bg-rose-500/20 px-2.5 py-1.5 text-xs text-rose-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            ))}

          {safeActiveTab === 'videos' &&
            (!permissions.manageVideos ? (
              <PermissionLockedCard sectionLabel="YouTube Videos" />
            ) : (
              <section className="glass-panel animate-fade-up rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Upload & Manage YouTube Showcase Videos ({videos.length})
                  </h2>
                  <p className="text-xs text-blue-100/75">
                    Videos uploaded here appear live on the CraftCore Homepage showcase gallery.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onResetVideos}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Restore Sample Videos
                </button>
              </div>

              {vidError && (
                <div className="rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-200">
                  {vidError}
                </div>
              )}

              <form onSubmit={handleVideoSubmit} className="grid gap-3 sm:grid-cols-12">
                <input
                  type="text"
                  required
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  placeholder="Video title (e.g. Spawn Showcase)"
                  className="glass-input sm:col-span-5 rounded-xl px-3 py-2 text-xs text-white placeholder-blue-200/45 outline-none"
                />
                <input
                  type="text"
                  required
                  value={vidUrl}
                  onChange={(e) => setVidUrl(e.target.value)}
                  placeholder="YouTube URL (youtube.com/watch?v=... or youtu.be/...)"
                  className="glass-input sm:col-span-4 rounded-xl px-3 py-2 text-xs text-white placeholder-blue-200/45 outline-none"
                />
                <select
                  value={vidCategory}
                  onChange={(e) => setVidCategory(e.target.value as ResourceCategory)}
                  className="glass-input sm:col-span-3 rounded-xl px-3 py-2 text-xs text-white outline-none"
                >
                  {RESOURCE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#09122e]">
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={vidDesc}
                  onChange={(e) => setVidDesc(e.target.value)}
                  placeholder="Short video summary..."
                  className="glass-input sm:col-span-7 rounded-xl px-3 py-2 text-xs text-white placeholder-blue-200/45 outline-none"
                />
                <input
                  type="text"
                  value={vidDuration}
                  onChange={(e) => setVidDuration(e.target.value)}
                  placeholder="04:30"
                  className="glass-input sm:col-span-2 rounded-xl px-3 py-2 font-mono text-xs text-white outline-none"
                />
                <button
                  type="submit"
                  className="glass-shine sm:col-span-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-3 py-2 text-xs font-bold text-slate-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Video
                </button>
              </form>

              <div className="grid gap-3 md:grid-cols-2">
                {videos.map((vid) => {
                  const parsed = parseYoutubeUrl(vid.youtubeUrl);
                  return (
                    <div
                      key={vid.id}
                      className="flex items-center gap-3 rounded-xl border border-white/35 bg-white/[0.04] p-3"
                    >
                      {parsed && (
                        <img
                          src={parsed.thumbnailUrl}
                          alt={vid.title}
                          className="h-14 w-24 shrink-0 rounded-lg border border-white/35 object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-bold text-white">
                          {vid.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-sky-200/80">
                          {vid.category} • {vid.duration}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-blue-100/70">
                          {vid.description}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteVideo(vid.id)}
                        title="Delete video"
                        className="rounded-lg border border-rose-400/40 bg-rose-500/15 p-2 text-rose-200 hover:bg-rose-500/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
            ))}

          {safeActiveTab === 'homepage' &&
            (!permissions.manageCms ? (
              <PermissionLockedCard sectionLabel="Site Text & CMS" />
            ) : (
              <HomepageCmsEditor
                siteConfig={siteConfig}
                onUpdateConfig={onUpdateConfig}
              />
            ))}

          {safeActiveTab === 'reviews_faq' &&
            (!permissions.manageCms ? (
              <PermissionLockedCard sectionLabel="Reviews & FAQ" />
            ) : (
              <ReviewsFaqEditor
                siteConfig={siteConfig}
                onUpdateConfig={onUpdateConfig}
              />
            ))}

          {safeActiveTab === 'theme' &&
            (!permissions.manageTheme ? (
              <PermissionLockedCard sectionLabel="Theme & Branding" />
            ) : (
              <ThemeBrandingEditor
                siteConfig={siteConfig}
                onUpdateConfig={onUpdateConfig}
                onResetAllCms={onResetAllCms}
              />
            ))}

          {safeActiveTab === 'roles' && canSeeRoles && (
            <AdminRolesEditor
              currentUser={currentUser}
              roleState={roleState}
              onRoleStateChange={onRoleStateChange}
            />
          )}
        </main>
      </div>
    </div>
  );
}
