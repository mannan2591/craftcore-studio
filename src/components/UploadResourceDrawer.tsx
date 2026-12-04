import {
  Check,
  FileUp,
  ImagePlus,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useState, type DragEvent, type FormEvent } from 'react';
import {
  extractFileExtension,
  formatFileSize,
} from '../services/resourceService';
import {
  COMMON_DEPENDENCIES,
  MINECRAFT_VERSIONS,
  RESOURCE_CATEGORIES,
  type MinecraftVersion,
  type Resource,
  type ResourceCategory,
  type ResourceInput,
} from '../types/resource';
import { BANNER_PRESETS } from '../utils/bannerArt';

interface UploadResourceDrawerProps {
  isOpen: boolean;
  editingResource: Resource | null;
  onClose: () => void;
  onSubmit: (
    input: ResourceInput,
    fileBlob: File | null,
    editingId?: string,
  ) => Promise<void>;
}

const ACCEPTED_RESOURCE_EXTENSIONS =
  '.zip,.jar,.sk,.yml,.yaml,.schem,.schematic,.litematic,.json,.txt';

export function UploadResourceDrawer({
  isOpen,
  editingResource,
  onClose,
  onSubmit,
}: UploadResourceDrawerProps) {
  const [title, setTitle] = useState(() => editingResource?.title ?? '');
  const [category, setCategory] = useState<ResourceCategory>(
    () => editingResource?.category ?? 'Plugins',
  );
  const [author, setAuthor] = useState(
    () => editingResource?.author ?? 'CraftCore Studio',
  );
  const [version, setVersion] = useState(
    () => editingResource?.version ?? 'v1.0.0',
  );
  const [mcVersions, setMcVersions] = useState<MinecraftVersion[]>(
    () => editingResource?.mcVersions ?? ['1.21.x', '1.20.x'],
  );
  const [isPaid, setIsPaid] = useState(() => editingResource?.isPaid ?? false);
  const [priceUsd, setPriceUsd] = useState(() =>
    editingResource?.priceUsd ? editingResource.priceUsd.toString() : '9.99',
  );
  const [tagline, setTagline] = useState(() => editingResource?.tagline ?? '');
  const [description, setDescription] = useState(
    () =>
      editingResource?.description ??
      '### Overview\nDescribe what makes your resource reliable, fast, and server-ready.\n\n#### Configuration\n- Clean YAML/Skript structure\n- Optimized for Paper & Purpur',
  );
  const [featuresText, setFeaturesText] = useState(
    () =>
      editingResource?.features.join('\n') ??
      'Zero-lag asynchronous execution\nClean dark-mode formatting & HEX colors\nFull permission & placeholder support',
  );
  const [installNotes, setInstallNotes] = useState(
    () =>
      editingResource?.installNotes ??
      '1. Download the package file.\n2. Place it in the appropriate server folder.\n3. Restart your server and verify console startup.',
  );
  const [dependencies, setDependencies] = useState<string[]>(
    () => editingResource?.dependencies ?? ['PlaceholderAPI'],
  );
  const [customDependency, setCustomDependency] = useState('');
  const [changelog, setChangelog] = useState(
    () =>
      editingResource?.versions[0]?.changelog ??
      'Initial release published on CraftCore Studio.',
  );
  const [youtubeUrl, setYoutubeUrl] = useState(
    () => editingResource?.youtubeUrl ?? '',
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(
    () => editingResource?.thumbnailUrl ?? BANNER_PRESETS[1].url,
  );

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState(
    () => editingResource?.fileName ?? 'CraftCorePlugin-v1.0.0.jar',
  );
  const [fileSize, setFileSize] = useState(
    () => editingResource?.fileSize ?? '1.2 MB',
  );
  const [fileType, setFileType] = useState(
    () => editingResource?.fileType ?? '.jar',
  );

  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCategoryPick = (nextCat: ResourceCategory) => {
    setCategory(nextCat);
    if (!editingResource) {
      const preset = BANNER_PRESETS.find((p) => p.category === nextCat);
      if (
        preset &&
        (thumbnailUrl.startsWith('/images/cat-') ||
          thumbnailUrl.startsWith('data:image/svg+xml'))
      ) {
        setThumbnailUrl(preset.url);
      }
      if (!uploadedFile) {
        const defaultExtMap: Record<ResourceCategory, string> = {
          Setups: '.zip',
          Plugins: '.jar',
          Maps: '.schem',
          Configs: '.yml',
          Skripts: '.sk',
        };
        const ext = defaultExtMap[nextCat];
        setFileType(ext);
        const rawTitle = title.trim();
        const withoutExt = rawTitle.toLowerCase().endsWith(ext)
          ? rawTitle.slice(0, -ext.length)
          : rawTitle;
        const baseSlug = withoutExt
          ? withoutExt.replace(/[^a-zA-Z0-9]+/g, '')
          : `CraftCore${nextCat.slice(0, -1)}`;
        setFileName(`${baseSlug}-${version}${ext}`);
      }
    }
  };

  const toggleMcVersion = (ver: MinecraftVersion) => {
    setMcVersions((prev) =>
      prev.includes(ver)
        ? prev.length > 1
          ? prev.filter((item) => item !== ver)
          : prev
        : [...prev, ver],
    );
  };

  const toggleDependency = (dep: string) => {
    if (dep === 'None') {
      setDependencies(['None']);
      return;
    }
    setDependencies((prev) => {
      const cleaned = prev.filter((d) => d !== 'None');
      return cleaned.includes(dep)
        ? cleaned.filter((d) => d !== dep)
        : [...cleaned, dep];
    });
  };

  const addCustomDependency = () => {
    const trimmed = customDependency.trim();
    if (!trimmed) return;
    setDependencies((prev) => {
      const cleaned = prev.filter((d) => d !== 'None');
      return cleaned.includes(trimmed) ? cleaned : [...cleaned, trimmed];
    });
    setCustomDependency('');
  };

  const handleResourceFileSelected = (file: File) => {
    setUploadedFile(file);
    setFileName(file.name);
    setFileSize(formatFileSize(file.size));
    setFileType(extractFileExtension(file.name));
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleResourceFileSelected(file);
    }
  };

  const handleImageFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnailUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Please provide a resource title.');
      return;
    }
    if (!tagline.trim()) {
      setErrorMsg('Please enter a short summary tagline.');
      return;
    }

    const parsedPrice = isPaid ? Math.max(0.99, Number(priceUsd) || 9.99) : null;
    const features = featuresText
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/^[-*]\s*/, ''))
      .filter(Boolean);

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const payload: ResourceInput = {
        title: title.trim(),
        tagline: tagline.trim(),
        category,
        author: author.trim() || 'CraftCore Studio',
        version: version.trim() || 'v1.0.0',
        mcVersions,
        isPaid,
        priceUsd: parsedPrice,
        fileName: fileName.trim() || `resource${fileType}`,
        fileSize: fileSize.trim() || '1.0 MB',
        fileType: fileType.trim() || '.zip',
        thumbnailUrl: thumbnailUrl.trim() || BANNER_PRESETS[0].url,
        description: description.trim() || tagline.trim(),
        features,
        installNotes: installNotes.trim(),
        dependencies: dependencies.length > 0 ? dependencies : ['None'],
        changelog: changelog.trim(),
        youtubeUrl: youtubeUrl.trim() || undefined,
      };

      await onSubmit(payload, uploadedFile, editingResource?.id);
      onClose();
    } catch {
      setErrorMsg('Failed to save resource. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-drawer-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-panel-strong animate-drawer-in flex h-full w-full max-w-2xl flex-col border-l border-white/35"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/35 bg-white/[0.03] px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="upload-drawer-title"
                className="font-display text-lg font-bold text-slate-50"
              >
                {editingResource ? 'Edit Resource' : 'Upload New Resource'}
              </h2>
              <p className="text-xs text-slate-400">
                {editingResource
                  ? 'Update details, push a new version, or replace the package file.'
                  : 'Publish a Minecraft Setup, Plugin, Map, Config, or Skript to CraftCore Studio.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg border border-white/35 bg-slate-800/70 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="resource-upload-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6"
        >
          {errorMsg && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300">
              {errorMsg}
            </div>
          )}

          {/* Title & Author */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Resource Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. HyperEconomy — Cross-Server Vault Core"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-blue-200/45 outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Creator / Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="CraftCore Studio"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-blue-200/45 outline-none"
              />
            </div>
          </div>

          {/* Category, Version & Pricing */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Category
              </label>
              <select
                value={category}
                onChange={(e) =>
                  handleCategoryPick(e.target.value as ResourceCategory)
                }
                className="glass-input w-full rounded-xl px-3 py-2.5 text-sm text-white outline-none"
              >
                {RESOURCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#09122e]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Version Tag
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="v1.0.0"
                className="glass-input w-full rounded-xl px-3.5 py-2.5 font-mono text-sm text-white outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Access / Price
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaid(false)}
                  className={`flex-1 rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                    !isPaid
                      ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                      : 'border-white/35 bg-white/[0.04] text-blue-100/70'
                  }`}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaid(true)}
                  className={`flex-1 rounded-xl border py-2.5 text-xs font-semibold transition-colors ${
                    isPaid
                      ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                      : 'border-white/35 bg-white/[0.04] text-blue-100/70'
                  }`}
                >
                  Paid
                </button>
              </div>
            </div>
          </div>

          {isPaid && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/[0.05] p-3.5">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200">
                Premium Price (USD)
              </label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-amber-300">
                  $
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.99"
                  value={priceUsd}
                  onChange={(e) => setPriceUsd(e.target.value)}
                  className="glass-input w-full rounded-xl py-2 pl-7 pr-3 font-mono text-sm text-white outline-none"
                />
              </div>
            </div>
          )}

          {/* Supported Minecraft Versions */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Supported Minecraft Versions
            </label>
            <div className="flex flex-wrap gap-2">
              {MINECRAFT_VERSIONS.map((ver) => {
                const selected = mcVersions.includes(ver);
                return (
                  <button
                    key={ver}
                    type="button"
                    onClick={() => toggleMcVersion(ver)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-medium transition-all ${
                      selected
                        ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                        : 'border-white/35 bg-white/[0.04] text-blue-100/70 hover:border-sky-300/40 hover:text-white'
                    }`}
                  >
                    {selected && <Check className="h-3 w-3" />}
                    {ver}
                  </button>
                );
              })}
            </div>
          </div>

          {/* File Upload Dropzone */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Resource File (.zip, .jar, .sk, .yml, .schem)
            </label>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-all duration-200 ${
                isDraggingFile
                  ? 'scale-[1.01] border-sky-400 bg-sky-500/15 shadow-[0_0_28px_rgba(56,189,248,0.28)]'
                  : 'border-white/35 bg-white/[0.04] hover:border-sky-400/55 hover:bg-blue-500/[0.08]'
              }`}
            >
              <input
                type="file"
                accept={ACCEPTED_RESOURCE_EXTENSIONS}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleResourceFileSelected(file);
                }}
                className="hidden"
              />
              <FileUp className="mb-2 h-7 w-7 text-emerald-400" />
              <p className="text-sm font-medium text-slate-200">
                {uploadedFile
                  ? `Selected: ${uploadedFile.name}`
                  : 'Drag & drop package file or click to browse'}
              </p>
              <p className="mt-1 font-mono text-xs text-slate-400">
                Current package: <span className="text-cyan-300">{fileName}</span> ({fileSize})
              </p>
            </label>
          </div>

          {/* Preview Banner Image */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Preview Thumbnail Banner
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/35 bg-slate-900">
                <img
                  src={thumbnailUrl}
                  alt="Preview banner"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="space-y-2.5">
                <input
                  type="url"
                  value={thumbnailUrl.startsWith('data:') ? '' : thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="Paste image URL (https://...)"
                  className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white placeholder-blue-200/45 outline-none"
                />

                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.12]">
                  <ImagePlus className="h-3.5 w-3.5 text-sky-300" />
                  Upload Thumbnail Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const img = e.target.files?.[0];
                      if (img) handleImageFileUpload(img);
                    }}
                    className="hidden"
                  />
                </label>

                <div className="grid grid-cols-5 gap-1.5">
                  {BANNER_PRESETS.map((preset) => {
                    const active = thumbnailUrl === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setThumbnailUrl(preset.url)}
                        title={preset.label}
                        className={`group overflow-hidden rounded-lg border text-center transition-all ${
                          active
                            ? 'border-sky-300 ring-2 ring-sky-400/40'
                            : 'border-white/35 hover:border-white/70'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.category}
                          className="aspect-video w-full object-cover"
                        />
                        <div className="bg-black/50 py-0.5 text-[9px] font-medium text-blue-100">
                          {preset.category}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Short Tagline */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Short Tagline *
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One-line summary shown on catalog cards..."
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-blue-200/45 outline-none"
            />
          </div>

          {/* Markdown Description */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Detailed Description (Markdown supported)
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input w-full rounded-xl p-3 font-mono text-xs leading-relaxed text-white outline-none"
            />
          </div>

          {/* Features & Install Notes */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Key Features (one per line)
              </label>
              <textarea
                rows={4}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="glass-input w-full rounded-xl p-3 text-xs leading-relaxed text-white outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Installation Notes
              </label>
              <textarea
                rows={4}
                value={installNotes}
                onChange={(e) => setInstallNotes(e.target.value)}
                className="glass-input w-full rounded-xl p-3 text-xs leading-relaxed text-white outline-none"
              />
            </div>
          </div>

          {/* Required Dependencies */}
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Required Dependencies
            </label>
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {COMMON_DEPENDENCIES.map((dep) => {
                const active = dependencies.includes(dep);
                return (
                  <button
                    key={dep}
                    type="button"
                    onClick={() => toggleDependency(dep)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                      active
                        ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                        : 'border-white/35 bg-white/[0.04] text-blue-100/70 hover:text-white'
                    }`}
                  >
                    {dep}
                  </button>
                );
              })}
              {dependencies
                .filter((d) => !COMMON_DEPENDENCIES.includes(d))
                .map((custom) => (
                  <button
                    key={custom}
                    type="button"
                    onClick={() => toggleDependency(custom)}
                    className="inline-flex items-center gap-1 rounded-md border border-sky-400/50 bg-sky-500/20 px-2.5 py-1 font-mono text-[11px] text-sky-200"
                  >
                    {custom}
                    <X className="h-3 w-3" />
                  </button>
                ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customDependency}
                onChange={(e) => setCustomDependency(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomDependency();
                  }
                }}
                placeholder="Add custom dependency (e.g. DecentHolograms)"
                className="glass-input flex-1 rounded-xl px-3 py-1.5 text-xs text-white placeholder-blue-200/45 outline-none"
              />
              <button
                type="button"
                onClick={addCustomDependency}
                className="inline-flex items-center gap-1 rounded-xl border border-white/35 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </div>

          {/* Changelog Note & Optional YouTube Showcase */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Release / Changelog Note
              </label>
              <input
                type="text"
                value={changelog}
                onChange={(e) => setChangelog(e.target.value)}
                placeholder="What changed in this version?"
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white placeholder-blue-200/45 outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                YouTube Preview URL (optional)
              </label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white placeholder-blue-200/45 outline-none"
              />
            </div>
          </div>
        </form>

        {/* Drawer Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-white/35 bg-white/[0.03] px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/35 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="resource-upload-form"
            disabled={isSubmitting}
            className="glass-shine inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 px-5 py-2 text-xs sm:text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.38)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
          >
            <Upload className="h-4 w-4 stroke-[2.5]" />
            {isSubmitting
              ? 'Saving...'
              : editingResource
                ? 'Save Changes'
                : 'Publish Resource'}
          </button>
        </div>
      </div>
    </div>
  );
}
