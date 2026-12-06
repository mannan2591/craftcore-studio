import { CheckCircle2, PackageOpen } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { AuthPages } from './components/AuthPages';
import { ConfirmModal } from './components/ConfirmModal';
import { DiscordIcon } from './components/DiscordIcon';
import { FilterBar } from './components/FilterBar';
import { ForestBackdrop } from './components/ForestBackdrop';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { ResourceCard } from './components/ResourceCard';
import { ResourceDetailModal } from './components/ResourceDetailModal';
import { RevealOnScroll, ScrollProgressBar } from './components/ScrollEffects';
import { UploadResourceDrawer } from './components/UploadResourceDrawer';
import { authService, getSavedSession } from './services/authService';
import { applyThemeCssVars, cmsService } from './services/cmsService';
import {
  formatCompactNumber,
  localResourceService,
  triggerResourceDownload,
} from './services/resourceService';
import { roleService } from './services/roleService';
import { videoService } from './services/videoService';
import type {
  AuthUser,
  RoleState,
  SignInCredentials,
  SignUpPayload,
} from './types/auth';
import type { SiteConfig } from './types/cms';
import {
  RESOURCE_CATEGORIES,
  type CategoryFilter,
  type MinecraftVersion,
  type PriceFilter,
  type Resource,
  type ResourceInput,
  type SortOption,
} from './types/resource';
import type { ShowcaseVideo, ShowcaseVideoInput } from './types/video';
import { copyTextToClipboard, getProductShareUrl } from './utils/shareUrl';

interface ToastState {
  id: number;
  message: string;
}

type AppRoute = 'home' | 'signin' | 'signup' | 'storefront' | 'admin';

function parseHashState(): { route: AppRoute; productId: string | null } {
  if (typeof window === 'undefined') return { route: 'home', productId: null };
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [segment, param] = raw.split('/');
  const lower = (segment || '').toLowerCase();

  if ((lower === 'product' || lower === 'resource') && param) {
    return { route: 'storefront', productId: decodeURIComponent(param) };
  }
  if (lower === 'admin') return { route: 'admin', productId: null };
  if (lower === 'storefront') return { route: 'storefront', productId: null };
  if (lower === 'signin') return { route: 'signin', productId: null };
  if (lower === 'signup') return { route: 'signup', productId: null };
  return { route: 'home', productId: null };
}

function writeHashRoute(route: AppRoute, productId?: string | null): void {
  if (typeof window === 'undefined') return;
  const target = productId
    ? `#/product/${encodeURIComponent(productId)}`
    : route === 'home'
      ? '#/'
      : `#/${route}`;
  if (window.location.hash !== target) {
    window.location.hash = target;
  }
}

function cleanOAuthQueryParams(): void {
  if (typeof window !== 'undefined' && window.location.search.includes('code=')) {
    window.history.replaceState(
      {},
      document.title,
      window.location.pathname + window.location.hash,
    );
  }
}

export function App() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => {
    const initial = cmsService.getConfig();
    applyThemeCssVars(initial);
    return initial;
  });

  const [videos, setVideos] = useState<ShowcaseVideo[]>(() =>
    videoService.listVideos(),
  );

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    getSavedSession(),
  );

  const [roleState, setRoleState] = useState<RoleState>(() =>
    roleService.getState(),
  );

  const initialHash = useMemo(() => parseHashState(), []);

  const [pendingProductId, setPendingProductId] = useState<string | null>(() => {
    const session = getSavedSession();
    return !session && initialHash.productId ? initialHash.productId : null;
  });

  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(() => {
    const session = getSavedSession();
    return session && initialHash.productId ? initialHash.productId : null;
  });

  const [route, setRoute] = useState<AppRoute>(() => {
    const session = getSavedSession();
    const hasAdmin = roleService.getPermissionsForUser(session).accessAdmin;
    if (initialHash.productId) {
      return session ? 'storefront' : 'signin';
    }
    if (initialHash.route === 'admin' && hasAdmin) return 'admin';
    if (initialHash.route === 'storefront' && session) return 'storefront';
    if (initialHash.route === 'signin' || initialHash.route === 'signup') {
      return session ? (hasAdmin ? 'admin' : 'storefront') : initialHash.route;
    }
    return session ? (hasAdmin ? 'admin' : 'storefront') : 'home';
  });

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [mcVersionFilter, setMcVersionFilter] = useState<'all' | MinecraftVersion>('all');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);

  const [pendingDelete, setPendingDelete] = useState<Resource | null>(null);
  const [isConfirmClearOpen, setIsConfirmClearOpen] = useState(false);
  const [isConfirmResetCmsOpen, setIsConfirmResetCmsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3400);
  };

  const navigateTo = (nextRoute: AppRoute, productId?: string | null) => {
    setRoute(nextRoute);
    writeHashRoute(nextRoute, productId);
  };

  const openProductModal = (resource: Resource) => {
    setSelectedResourceId(resource.id);
    if (route === 'storefront') {
      writeHashRoute('storefront', resource.id);
    }
  };

  const closeProductModal = () => {
    setSelectedResourceId(null);
    if (route === 'storefront') {
      writeHashRoute('storefront');
    }
  };

  useEffect(() => {
    applyThemeCssVars(siteConfig);
  }, [siteConfig]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashState();
      if (parsed.productId) {
        if (currentUser) {
          setSelectedResourceId(parsed.productId);
          setRoute('storefront');
        } else {
          setPendingProductId(parsed.productId);
          setRoute('signin');
        }
        return;
      }
      if (parsed.route === 'admin') {
        if (roleService.getPermissionsForUser(currentUser).accessAdmin) {
          setRoute('admin');
        } else {
          setRoute(currentUser ? 'storefront' : 'signin');
          writeHashRoute(currentUser ? 'storefront' : 'signin');
        }
        return;
      }
      if (parsed.route === 'storefront' && !currentUser) {
        setRoute('signin');
        writeHashRoute('signin');
        return;
      }
      setRoute(parsed.route);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [currentUser]);

  useEffect(() => {
    let mounted = true;
    localResourceService.listResources().then((items) => {
      if (mounted) {
        setResources(items);
        setIsLoading(false);
      }
    });

    authService.getActiveSession().then((sessionUser) => {
      if (mounted && sessionUser) {
        cleanOAuthQueryParams();
        setCurrentUser(sessionUser);
        const parsed = parseHashState();
        if (parsed.productId) {
          setSelectedResourceId(parsed.productId);
          setRoute('storefront');
          writeHashRoute('storefront', parsed.productId);
        } else {
          const dest: AppRoute = roleService.getPermissionsForUser(sessionUser).accessAdmin
            ? 'admin'
            : 'storefront';
          setRoute(dest);
          writeHashRoute(dest);
        }
      }
    });

    const unsubscribe = authService.subscribeToAuthChanges((sessionUser) => {
      if (!mounted) return;
      if (sessionUser) {
        cleanOAuthQueryParams();
      }
      setCurrentUser(sessionUser);
      if (sessionUser) {
        const parsed = parseHashState();
        if (parsed.productId) {
          setSelectedResourceId(parsed.productId);
          setRoute('storefront');
          writeHashRoute('storefront', parsed.productId);
        } else {
          const dest: AppRoute = roleService.getPermissionsForUser(sessionUser).accessAdmin
            ? 'admin'
            : 'storefront';
          setRoute(dest);
          writeHashRoute(dest);
        }
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const userPermissions = roleService.getPermissionsForUser(currentUser);
  const isAdminSession = userPermissions.accessAdmin;
  const isOnAdminPage = isAdminSession && route === 'admin';

  const handleRoleStateChange = (next: RoleState, notice: string) => {
    setRoleState(next);
    showToast(notice);
  };

  const handleUpdateSiteConfig = (next: SiteConfig) => {
    if (!userPermissions.manageCms && !userPermissions.manageTheme) return;
    const saved = cmsService.saveConfig(next);
    setSiteConfig(saved);
  };

  const handleConfirmResetCms = () => {
    if (!userPermissions.manageTheme) return;
    const defaults = cmsService.resetConfig();
    setSiteConfig(defaults);
    setIsConfirmResetCmsOpen(false);
    showToast('Restored all site text, logo, background & theme defaults');
  };

  const completePostAuthRedirect = (user: AuthUser) => {
    if (pendingProductId) {
      const targetId = pendingProductId;
      setPendingProductId(null);
      setSelectedResourceId(targetId);
      navigateTo('storefront', targetId);
      return;
    }
    const roleDef = roleService.getRoleById(user.role);
    if (roleService.getPermissionsForUser(user).accessAdmin) {
      navigateTo('admin');
      showToast(`Signed in as ${user.username} (${roleDef.name})`);
    } else {
      navigateTo('storefront');
      showToast(`Welcome, ${user.username} (${roleDef.name})!`);
    }
  };

  const handleSignIn = async (credentials: SignInCredentials) => {
    const user = await authService.signIn(credentials);
    setCurrentUser(user);
    completePostAuthRedirect(user);
  };

  const handleSignUp = async (payload: SignUpPayload) => {
    const user = await authService.signUp(payload);
    setCurrentUser(user);
    completePostAuthRedirect(user);
  };

  const handleGoogleSignIn = async () => {
    await authService.signInWithGoogle();
  };

  const handleSignOut = async () => {
    await authService.signOut();
    setCurrentUser(null);
    setIsUploadOpen(false);
    setEditingResource(null);
    setSelectedResourceId(null);
    setPendingProductId(null);
    navigateTo('home');
    showToast(`Signed out of ${siteConfig.branding.brandName} ${siteConfig.branding.brandAccent}`);
  };

  const handleShareResource = async (resource: Resource) => {
    const shareUrl = getProductShareUrl(resource.id);
    const copied = await copyTextToClipboard(shareUrl);
    if (copied) {
      showToast(`Copied share link for "${resource.title}"`);
    } else {
      showToast(`Share URL ready: #/product/${resource.id}`);
    }
  };

  const handleAddVideo = (input: ShowcaseVideoInput) => {
    if (!userPermissions.manageVideos) return;
    const created = videoService.addVideo(input);
    setVideos((prev) => [created, ...prev]);
    showToast(`Added YouTube video "${created.title}"`);
  };

  const handleDeleteVideo = (id: string) => {
    if (!userPermissions.manageVideos) return;
    const next = videoService.deleteVideo(id);
    setVideos(next);
    showToast('Removed YouTube video');
  };

  const handleResetVideos = () => {
    if (!userPermissions.manageVideos) return;
    const next = videoService.resetStarterVideos();
    setVideos(next);
    showToast('Restored sample YouTube showcase videos');
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      All: resources.length,
      Setups: 0,
      Plugins: 0,
      Maps: 0,
      Configs: 0,
      Skripts: 0,
    };
    for (const item of resources) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [resources]);

  const totalDownloadsLabel = useMemo(() => {
    const total = resources.reduce((sum, item) => sum + item.downloads, 0);
    return formatCompactNumber(total);
  }, [resources]);

  const filteredResources = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = resources.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) {
        return false;
      }

      if (
        mcVersionFilter !== 'all' &&
        !item.mcVersions.includes(mcVersionFilter) &&
        !item.mcVersions.includes('Universal')
      ) {
        return false;
      }

      if (priceFilter === 'free' && item.isPaid) return false;
      if (priceFilter === 'paid' && !item.isPaid) return false;

      if (query) {
        const haystack = [
          item.title,
          item.tagline,
          item.author,
          item.category,
          item.fileType,
          ...item.dependencies,
          ...item.mcVersions,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'most_downloaded') {
        return b.downloads - a.downloads;
      }
      if (sortBy === 'top_rated') {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return b.downloads - a.downloads;
      }
      return (
        new Date(b.updatedAt || b.createdAt).getTime() -
        new Date(a.updatedAt || a.createdAt).getTime()
      );
    });
  }, [resources, activeCategory, mcVersionFilter, priceFilter, searchQuery, sortBy]);

  const selectedResource = useMemo(
    () => resources.find((item) => item.id === selectedResourceId) ?? null,
    [resources, selectedResourceId],
  );

  const sharedProduct = useMemo(
    () => resources.find((item) => item.id === pendingProductId) ?? null,
    [resources, pendingProductId],
  );

  const hasActiveFilters =
    activeCategory !== 'All' ||
    mcVersionFilter !== 'all' ||
    priceFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const handleResetFilters = () => {
    setActiveCategory('All');
    setMcVersionFilter('all');
    setPriceFilter('all');
    setSearchQuery('');
  };

  const handleDownload = async (resource: Resource, selectedVersion?: string) => {
    const result = await triggerResourceDownload(resource, selectedVersion);
    const updated = await localResourceService.incrementDownload(resource.id);
    if (updated) {
      setResources((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    }
    showToast(`Downloading ${result.fileName}`);
  };

  const handleUploadSubmit = async (
    input: ResourceInput,
    fileBlob: File | null,
    editingId?: string,
  ) => {
    if (!userPermissions.manageResources) return;
    if (editingId) {
      const updated = await localResourceService.updateResource(
        editingId,
        input,
        fileBlob,
      );
      setResources((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      showToast(`Updated "${updated.title}"`);
    } else {
      const created = await localResourceService.createResource(input, fileBlob);
      setResources((prev) => [created, ...prev]);
      showToast(`Published "${created.title}"`);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !userPermissions.manageResources) return;
    const target = pendingDelete;
    await localResourceService.deleteResource(target.id);
    setResources((prev) => prev.filter((item) => item.id !== target.id));
    if (selectedResourceId === target.id) {
      closeProductModal();
    }
    setPendingDelete(null);
    showToast(`Deleted "${target.title}"`);
  };

  const handleLoadSamples = async () => {
    if (!userPermissions.manageResources) return;
    const samples = await localResourceService.loadStarterSamples();
    setResources(samples);
    handleResetFilters();
    showToast('Loaded starter catalog samples (starting at 0 downloads)');
  };

  const handleConfirmClearCatalog = async () => {
    if (!userPermissions.manageResources) return;
    const empty = await localResourceService.clearCatalog();
    setResources(empty);
    setIsConfirmClearOpen(false);
    handleResetFilters();
    showToast('Cleared catalog back to 0 resources');
  };

  const renderToast = () =>
    toast && (
      <div
        key={toast.id}
        className="glass-panel-strong animate-toast-in fixed bottom-5 right-5 z-50 overflow-hidden rounded-xl border-sky-400/45 px-4 py-3 text-xs font-medium text-sky-100"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
          <span>{toast.message}</span>
        </div>
        <div className="animate-toast-bar absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400" />
      </div>
    );

  const renderBackdrop = () => (
    <ForestBackdrop
      backgroundUrl={siteConfig.theme.backgroundUrl}
      showSpores={siteConfig.theme.showSpores}
    />
  );

  /* 1. Public Homepage (#/) */
  if (route === 'home' || (!currentUser && route !== 'signin' && route !== 'signup')) {
    return (
      <>
        {renderBackdrop()}
        <HomePage
          currentUser={currentUser}
          resources={resources}
          videos={videos}
          siteConfig={siteConfig}
          onOpenAuth={(mode) => {
            setPendingProductId(null);
            navigateTo(mode);
          }}
          onGoToStorefront={(category, initialQuery) => {
            if (!currentUser) {
              navigateTo('signin');
              return;
            }
            setActiveCategory(category ?? 'All');
            setSearchQuery(initialQuery ?? '');
            navigateTo('storefront');
          }}
          onGoToAdmin={() => {
            if (!isAdminSession) {
              navigateTo('signin');
              return;
            }
            navigateTo('admin');
          }}
          onSelectResource={(res) => {
            setSelectedResourceId(res.id);
            navigateTo('storefront', res.id);
          }}
          onShareResource={handleShareResource}
          onSignOut={handleSignOut}
        />
        {renderToast()}
      </>
    );
  }

  /* 2. Sign In / Sign Up Gate (#/signin, #/signup) */
  if (!currentUser || route === 'signin' || route === 'signup') {
    return (
      <>
        {renderBackdrop()}
        <AuthPages
          mode={route === 'signup' ? 'signup' : 'signin'}
          branding={siteConfig.branding}
          sharedProduct={sharedProduct}
          onSwitchMode={(nextMode) => navigateTo(nextMode)}
          onBackHome={() => {
            setPendingProductId(null);
            navigateTo('home');
          }}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onGoogleSignIn={handleGoogleSignIn}
        />
        {renderToast()}
      </>
    );
  }

  /* 3. Completely Separate Admin Console Page (#/admin) */
  if (isOnAdminPage && currentUser) {
    return (
      <>
        {renderBackdrop()}
        <ScrollProgressBar />
        <AdminPage
          currentUser={currentUser}
          resources={resources}
          videos={videos}
          siteConfig={siteConfig}
          roleState={roleState}
          onRoleStateChange={handleRoleStateChange}
          onUpdateConfig={handleUpdateSiteConfig}
          onResetAllCms={() => setIsConfirmResetCmsOpen(true)}
          onOpenUpload={() => {
            setEditingResource(null);
            setIsUploadOpen(true);
          }}
          onEditResource={(res) => {
            setEditingResource(res);
            setIsUploadOpen(true);
          }}
          onDeleteResource={(res) => setPendingDelete(res)}
          onPreviewResource={(res) => setSelectedResourceId(res.id)}
          onShareResource={handleShareResource}
          onLoadSamples={handleLoadSamples}
          onClearCatalog={() => setIsConfirmClearOpen(true)}
          onAddVideo={handleAddVideo}
          onDeleteVideo={handleDeleteVideo}
          onResetVideos={handleResetVideos}
          onGoHome={() => navigateTo('home')}
          onGoStorefront={() => navigateTo('storefront')}
          onSignOut={handleSignOut}
        />

        {selectedResource && (
          <ResourceDetailModal
            key={selectedResource.id}
            resource={selectedResource}
            appMode="admin"
            onClose={closeProductModal}
            onDownload={handleDownload}
            onShare={handleShareResource}
            onEdit={(res) => {
              setEditingResource(res);
              setIsUploadOpen(true);
            }}
            onDelete={(res) => setPendingDelete(res)}
          />
        )}

        {isUploadOpen && (
          <UploadResourceDrawer
            key={editingResource?.id ?? 'new-resource'}
            isOpen={isUploadOpen}
            editingResource={editingResource}
            onClose={() => {
              setIsUploadOpen(false);
              setEditingResource(null);
            }}
            onSubmit={handleUploadSubmit}
          />
        )}

        <ConfirmModal
          isOpen={Boolean(pendingDelete)}
          title="Delete Resource"
          message={`Are you sure you want to remove "${pendingDelete?.title}" from ${siteConfig.branding.brandName}? This action cannot be undone.`}
          confirmLabel="Delete Resource"
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />

        <ConfirmModal
          isOpen={isConfirmClearOpen}
          title="Clear Entire Catalog"
          message="This will remove all resources and reset your local catalog back to 0 items."
          confirmLabel="Clear Catalog (0)"
          onConfirm={handleConfirmClearCatalog}
          onCancel={() => setIsConfirmClearOpen(false)}
        />

        <ConfirmModal
          isOpen={isConfirmResetCmsOpen}
          title="Reset All Site Content & Theme"
          message="This will restore all Homepage copy, Storefront copy, branding, logo, Discord URL, and glass appearance settings back to defaults."
          confirmLabel="Reset All CMS"
          onConfirm={handleConfirmResetCms}
          onCancel={() => setIsConfirmResetCmsOpen(false)}
        />

        {renderToast()}
      </>
    );
  }

  /* 4. User Storefront Page (#/storefront or #/product/<id>) */
  return (
    <>
      {renderBackdrop()}
      <ScrollProgressBar />
      <div className="bg-craft-glass-canvas relative z-10 min-h-screen text-slate-100 flex flex-col">
        <Navbar
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          categoryCounts={categoryCounts}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          currentUser={currentUser}
          branding={siteConfig.branding}
          onGoToAdminPage={() => navigateTo('admin')}
          onOpenAuth={(mode) => navigateTo(mode)}
          onSignOut={handleSignOut}
          onGoHome={() => navigateTo('home')}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <FilterBar
            activeCategory={activeCategory}
            mcVersionFilter={mcVersionFilter}
            onMcVersionChange={setMcVersionFilter}
            priceFilter={priceFilter}
            onPriceChange={setPriceFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            totalMatching={filteredResources.length}
            totalResources={resources.length}
            totalDownloadsLabel={totalDownloadsLabel}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
            storefrontCopy={siteConfig.storefront}
          />

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="glass-card h-76 animate-pulse rounded-2xl"
                />
              ))}
            </div>
          ) : filteredResources.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredResources.map((resource, idx) => (
                <RevealOnScroll
                  key={resource.id}
                  direction="up"
                  delayMs={(idx % 4) * 55}
                >
                  <ResourceCard
                    resource={resource}
                    index={idx}
                    onSelect={openProductModal}
                    onQuickDownload={(res) => handleDownload(res)}
                    onShare={handleShareResource}
                  />
                </RevealOnScroll>
              ))}
            </div>
          ) : (
            <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/35 bg-white/5 text-slate-300">
                <PackageOpen className="h-6 w-6" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                {resources.length === 0
                  ? 'No resources published yet'
                  : 'No matching resources found'}
              </h3>
              <p className="mt-1 max-w-md text-sm text-slate-300/80">
                {resources.length === 0
                  ? 'CraftCore Studio is starting fresh from zero. Resources will appear here once an administrator publishes new Setups, Plugins, Maps, Configs, or Skripts.'
                  : 'Try adjusting your search keywords, Minecraft version, or category filter to discover more packs.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-xl border border-white/35 bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-200 backdrop-blur-md hover:bg-sky-500/30"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}
        </main>

        {/* 95% Transparent Glass Footer */}
        <footer className="border-t border-white/35 bg-[#050b24]/[0.05] backdrop-blur-xl py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-blue-100/75 sm:flex-row sm:px-6">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-white">
                {siteConfig.branding.brandName} {siteConfig.branding.brandAccent}
              </span>
              <span>•</span>
              <span>{RESOURCE_CATEGORIES.join(' · ')}</span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={siteConfig.branding.discordUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-200 hover:text-white transition-colors"
              >
                <DiscordIcon className="h-3.5 w-3.5" />
                <span>Join Discord</span>
              </a>
              <span>•</span>
              <span>{siteConfig.branding.footerNote}</span>
            </div>
          </div>
        </footer>

        {selectedResource && (
          <ResourceDetailModal
            key={selectedResource.id}
            resource={selectedResource}
            appMode="user"
            onClose={closeProductModal}
            onDownload={handleDownload}
            onShare={handleShareResource}
            onEdit={() => {}}
            onDelete={() => {}}
          />
        )}

        {renderToast()}
      </div>
    </>
  );
}

export default App;
