import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  FileArchive,
  History,
  Layers,
  Link2,
  PackageCheck,
  Share2,
  ShieldAlert,
  Star,
  Terminal,
  Trash2,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AppMode, Resource } from '../types/resource';
import { parseYoutubeUrl } from '../utils/youtube';
import { getProductShareUrl } from '../utils/shareUrl';
import { CategoryBadge } from './CategoryBadge';
import { MarkdownBlock } from './MarkdownBlock';

interface ResourceDetailModalProps {
  resource: Resource | null;
  appMode: AppMode;
  onClose: () => void;
  onDownload: (resource: Resource, selectedVersion?: string) => void;
  onShare: (resource: Resource) => void;
  onEdit: (resource: Resource) => void;
  onDelete: (resource: Resource) => void;
}

type DetailTab = 'overview' | 'install' | 'versions' | 'video';

export function ResourceDetailModal({
  resource,
  appMode,
  onClose,
  onDownload,
  onShare,
  onEdit,
  onDelete,
}: ResourceDetailModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [selectedVersion, setSelectedVersion] = useState<string>(
    () => resource?.versions[0]?.version || resource?.version || '',
  );
  const [unlockedPaidIds, setUnlockedPaidIds] = useState<Record<string, boolean>>({});
  const [copiedFile, setCopiedFile] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [downloadedFlash, setDownloadedFlash] = useState(false);

  useEffect(() => {
    if (!resource) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resource, onClose]);

  if (!resource) return null;

  const activeVersionObj =
    resource.versions.find((v) => v.version === selectedVersion) ??
    resource.versions[0];

  const parsedVideo = resource.youtubeUrl
    ? parseYoutubeUrl(resource.youtubeUrl)
    : null;

  const isPaidLocked =
    resource.isPaid &&
    appMode === 'user' &&
    !unlockedPaidIds[resource.id];

  const handlePrimaryDownload = () => {
    if (isPaidLocked) {
      setUnlockedPaidIds((prev) => ({ ...prev, [resource.id]: true }));
    }
    onDownload(resource, activeVersionObj?.version || resource.version);
    setDownloadedFlash(true);
    setTimeout(() => setDownloadedFlash(false), 1600);
  };

  const handleCopyFileName = async () => {
    const name = activeVersionObj?.fileName || resource.fileName;
    try {
      await navigator.clipboard.writeText(name);
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 1500);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  const handleShareClick = () => {
    onShare(resource);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1600);
  };

  const shareUrl = getProductShareUrl(resource.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong animate-modal-in relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl"
      >
        {/* Top Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-xl border border-white/35 bg-black/50 text-slate-200 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Hero Banner */}
          <div className="relative h-48 sm:h-60 w-full overflow-hidden border-b border-white/35 bg-slate-950/60">
            <img
              src={resource.thumbnailUrl}
              alt={resource.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b111e] via-[#0b111e]/45 to-black/25" />

            <div className="absolute bottom-4 left-5 right-14 flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={resource.category} size="md" />
                  {resource.isPaid && resource.priceUsd ? (
                    <span className="rounded-lg border border-amber-300/40 bg-amber-500/25 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-200 backdrop-blur-md">
                      Premium • ${resource.priceUsd.toFixed(2)}
                    </span>
                  ) : (
                    <span className="rounded-lg border border-emerald-300/35 bg-emerald-500/25 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-200 backdrop-blur-md">
                      Free Download
                    </span>
                  )}
                  <span className="rounded-lg border border-white/35 bg-black/50 px-2 py-0.5 font-mono text-xs text-cyan-300 backdrop-blur-md">
                    {resource.fileType}
                  </span>
                </div>
                <h2
                  id="resource-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white"
                >
                  {resource.title}
                </h2>
              </div>
            </div>
          </div>

          {/* Meta & Action Strip */}
          <div className="border-b border-white/35 bg-white/[0.03] px-5 py-4 backdrop-blur-md">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Author & Stats */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-blue-100/85">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="h-4 w-4 text-sky-300" />
                  by <strong className="text-white">{resource.author}</strong>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Download className="h-4 w-4 text-sky-300" />
                  {resource.downloads.toLocaleString()}{' '}
                  {resource.downloads === 1 ? 'download' : 'downloads'}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-amber-300">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {resource.rating.toFixed(1)} ({resource.reviewCount})
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-blue-100/75">
                  <FileArchive className="h-4 w-4 text-sky-300/75" />
                  {activeVersionObj?.fileSize || resource.fileSize}
                </span>
              </div>

              {/* Version Selector + Download CTA */}
              <div className="flex flex-wrap items-center gap-2.5">
                {resource.versions.length > 0 && (
                  <select
                    aria-label="Select resource version"
                    value={selectedVersion}
                    onChange={(e) => setSelectedVersion(e.target.value)}
                    className="glass-input rounded-xl px-3 py-2 font-mono text-xs text-white outline-none"
                  >
                    {resource.versions.map((ver) => (
                      <option key={ver.version} value={ver.version} className="bg-[#09122e]">
                        {ver.version} ({ver.releaseDate})
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={handleShareClick}
                  title="Copy shareable link to send to a friend"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur-md transition-all ${
                    copiedShare
                      ? 'border-sky-300 bg-sky-500/25 text-sky-100'
                      : 'border-white/35 bg-white/[0.06] text-white hover:border-sky-300/60 hover:bg-white/[0.14]'
                  }`}
                >
                  {copiedShare ? (
                    <Check className="h-3.5 w-3.5 text-sky-300" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5 text-sky-300" />
                  )}
                  <span>{copiedShare ? 'Link Copied!' : 'Share Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrimaryDownload}
                  className={`glass-shine inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all duration-200 active:scale-[0.97] ${
                    downloadedFlash
                      ? 'bg-sky-400 text-slate-950 shadow-[0_0_26px_rgba(56,189,248,0.6)]'
                      : isPaidLocked
                        ? 'bg-amber-400 text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.3)] hover:bg-amber-300'
                        : 'bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.4)] hover:brightness-110'
                  }`}
                >
                  {downloadedFlash ? (
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  ) : (
                    <Download className="h-4 w-4 stroke-[2.5]" />
                  )}
                  {downloadedFlash
                    ? 'Downloaded!'
                    : isPaidLocked
                      ? `Unlock & Download ($${resource.priceUsd?.toFixed(2)})`
                      : `Download ${activeVersionObj?.version || resource.version}`}
                </button>
              </div>
            </div>

            {/* MC Versions + Tagline */}
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs sm:text-sm text-blue-100/80">{resource.tagline}</p>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-medium text-blue-200/70">MC:</span>
                {resource.mcVersions.map((ver) => (
                  <span
                    key={ver}
                    className="rounded-md border border-white/35 bg-white/[0.05] px-2 py-0.5 font-mono text-[11px] text-white"
                  >
                    {ver}
                  </span>
                ))}
              </div>
            </div>
          </div>

            {/* Detail Navigation Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto border-b border-white/35 bg-white/[0.03] px-5">
            {(
              [
                { id: 'overview', label: 'Overview & Features', Icon: Layers },
                { id: 'install', label: 'Installation & Dependencies', Icon: Terminal },
                { id: 'versions', label: 'Changelog & Versions', Icon: History },
                ...(parsedVideo
                  ? [{ id: 'video' as const, label: 'Video Showcase', Icon: Video }]
                  : []),
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-3 text-xs sm:text-sm font-medium transition-colors ${
                    active
                      ? 'text-sky-300'
                      : 'text-blue-100/70 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                  {active && (
                    <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Panel Body */}
          <div key={activeTab} className="animate-fade-up p-5 sm:p-6">
            {activeTab === 'overview' && (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-4">
                  <MarkdownBlock content={resource.description} />
                </div>

                <aside className="space-y-4">
                  {/* Key Features */}
                  <div className="rounded-xl border border-white/35 bg-white/[0.04] p-4 backdrop-blur-md">
                    <h4 className="font-display mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                      <PackageCheck className="h-4 w-4" />
                      Key Features
                    </h4>
                    {resource.features.length > 0 ? (
                      <ul className="space-y-2.5">
                        {resource.features.map((feat, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs leading-relaxed text-blue-50/90"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-300" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-blue-200/60">
                        No feature highlights listed.
                      </p>
                    )}
                  </div>

                  {/* Package Info */}
                  <div className="rounded-xl border border-white/35 bg-white/[0.04] p-4 space-y-2.5 text-xs backdrop-blur-md">
                    <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                      Package Metadata
                    </h4>
                    <div className="flex items-center justify-between gap-2 border-b border-white/35 pb-2">
                      <span className="text-blue-200/70">File Name</span>
                      <button
                        type="button"
                        onClick={handleCopyFileName}
                        title="Copy filename"
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/35 bg-white/[0.05] px-2 py-0.5 font-mono text-white transition-colors hover:border-sky-400/50 hover:text-sky-200"
                      >
                        <span className="truncate max-w-[140px]">
                          {activeVersionObj?.fileName || resource.fileName}
                        </span>
                        {copiedFile ? (
                          <Check className="h-3 w-3 text-sky-300 shrink-0" />
                        ) : (
                          <Copy className="h-3 w-3 text-blue-200/70 shrink-0" />
                        )}
                      </button>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-white/35 pb-2">
                      <span className="text-blue-200/70">File Size</span>
                      <span className="font-mono text-white">
                        {activeVersionObj?.fileSize || resource.fileSize}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-white/35 pb-2">
                      <span className="text-blue-200/70">Dependencies</span>
                      <span className="font-mono text-sky-300">
                        {resource.dependencies.length > 0
                          ? resource.dependencies.join(', ')
                          : 'None'}
                      </span>
                    </div>
                    <div className="pt-1 space-y-1.5">
                      <span className="text-blue-200/70 block">Share with Friend</span>
                      <button
                        type="button"
                        onClick={handleShareClick}
                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/35 bg-white/[0.05] px-2.5 py-1.5 font-mono text-[11px] text-sky-200 hover:border-sky-300/60 hover:bg-white/[0.12]"
                      >
                        <span className="truncate">{shareUrl}</span>
                        {copiedShare ? (
                          <Check className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5 text-sky-300 shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            )}

            {activeTab === 'install' && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-display mb-2.5 text-sm font-semibold uppercase tracking-wider text-sky-300">
                    Required Dependencies
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {(resource.dependencies.length > 0
                      ? resource.dependencies
                      : ['None']
                    ).map((dep) => (
                      <span
                        key={dep}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/[0.08] px-3 py-1.5 font-mono text-xs font-medium text-sky-200"
                      >
                        {dep}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-white/35 bg-white/[0.04] p-5 backdrop-blur-md">
                  <h4 className="font-display mb-3 text-sm font-semibold uppercase tracking-wider text-sky-300">
                    Installation & Setup Instructions
                  </h4>
                  <MarkdownBlock
                    content={
                      resource.installNotes ||
                      '1. Download the package.\n2. Drop it into your server directory and restart.'
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === 'versions' && (
              <div className="space-y-3">
                {resource.versions.map((ver, index) => {
                  const isSelected = ver.version === activeVersionObj?.version;
                  return (
                    <div
                      key={ver.version}
                      className={`rounded-xl border p-4 backdrop-blur-md transition-colors ${
                        isSelected
                          ? 'border-sky-400/45 bg-sky-500/[0.08]'
                          : 'border-white/35 bg-white/[0.04]'
                      }`}
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-white">
                            {ver.version}
                          </span>
                          {index === 0 && (
                            <span className="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-sky-200">
                              Latest
                            </span>
                          )}
                          <span className="text-xs text-blue-200/65">
                            Released {ver.releaseDate}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-blue-100/75">
                            {ver.fileName} • {ver.fileSize}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDownload(resource, ver.version)}
                            className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-200 hover:bg-sky-400 hover:text-slate-950 transition-colors"
                          >
                            <Download className="h-3 w-3" />
                            Get
                          </button>
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-blue-100/85">
                        {ver.changelog}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'video' && parsedVideo && (
              <div className="space-y-3">
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-white/35 bg-black">
                  <iframe
                    src={parsedVideo.embedUrl}
                    title={`${resource.title} YouTube showcase`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer (Admin controls + quick info) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/35 bg-white/[0.03] px-5 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldAlert className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {resource.storedFileId
                ? 'Creator-uploaded file ready in local storage'
                : 'Verified CraftCore starter package'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {appMode === 'admin' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(resource);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Resource
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete(resource);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/35 bg-slate-800/80 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
