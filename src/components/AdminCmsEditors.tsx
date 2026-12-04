import {
  ImagePlus,
  MessageSquarePlus,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_SITE_CONFIG, THEME_PRESETS } from '../services/cmsService';
import type { SiteConfig, ThemePresetId } from '../types/cms';
import { DiscordIcon } from './DiscordIcon';

interface CmsEditorProps {
  siteConfig: SiteConfig;
  onUpdateConfig: (next: SiteConfig) => void;
}

function fileToDataUrl(file: File, onLoaded: (url: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') {
      onLoaded(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

export function HomepageCmsEditor({ siteConfig, onUpdateConfig }: CmsEditorProps) {
  const { homepage, storefront } = siteConfig;

  const updateHomepage = (patch: Partial<SiteConfig['homepage']>) => {
    onUpdateConfig({
      ...siteConfig,
      homepage: { ...homepage, ...patch },
    });
  };

  const updateStorefront = (patch: Partial<SiteConfig['storefront']>) => {
    onUpdateConfig({
      ...siteConfig,
      storefront: { ...storefront, ...patch },
    });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Section Editor */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-base font-bold text-white">
          Homepage Hero Section
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Hero Top Badge
            </label>
            <input
              type="text"
              value={homepage.heroBadge}
              onChange={(e) => updateHomepage({ heroBadge: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Headline Prefix
            </label>
            <input
              type="text"
              value={homepage.heroTitlePrefix}
              onChange={(e) => updateHomepage({ heroTitlePrefix: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Highlight Text
              </label>
              <input
                type="text"
                value={homepage.heroTitleHighlight}
                onChange={(e) => updateHomepage({ heroTitleHighlight: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-sky-200 outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
                Suffix
              </label>
              <input
                type="text"
                value={homepage.heroTitleSuffix}
                onChange={(e) => updateHomepage({ heroTitleSuffix: e.target.value })}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white outline-none"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={homepage.heroSubtitle}
              onChange={(e) => updateHomepage({ heroSubtitle: e.target.value })}
              className="glass-input w-full rounded-xl p-3 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Primary Button Label
            </label>
            <input
              type="text"
              value={homepage.heroPrimaryCta}
              onChange={(e) => updateHomepage({ heroPrimaryCta: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Secondary Button Label
            </label>
            <input
              type="text"
              value={homepage.heroSecondaryCta}
              onChange={(e) => updateHomepage({ heroSecondaryCta: e.target.value })}
              className="glass-input w-full rounded-xl px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>
      </div>

      {/* Hero Stack Card & Highlights */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-white">
            Hero Floating Stack Card
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={homepage.stackCardTitle}
              onChange={(e) => updateHomepage({ stackCardTitle: e.target.value })}
              placeholder="Card header"
              className="glass-input rounded-xl px-3 py-2 font-mono text-xs text-white outline-none"
            />
            <input
              type="text"
              value={homepage.stackVersionBadge}
              onChange={(e) => updateHomepage({ stackVersionBadge: e.target.value })}
              placeholder="Version badge"
              className="glass-input rounded-xl px-3 py-2 font-mono text-xs text-white outline-none"
            />
          </div>
          <div className="space-y-2">
            {homepage.stackItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = homepage.stackItems.map((row, i) =>
                      i === idx ? { ...row, label: e.target.value } : row,
                    );
                    updateHomepage({ stackItems: next });
                  }}
                  className="glass-input col-span-2 rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={item.tag}
                  onChange={(e) => {
                    const next = homepage.stackItems.map((row, i) =>
                      i === idx ? { ...row, tag: e.target.value } : row,
                    );
                    updateHomepage({ stackItems: next });
                  }}
                  className="glass-input rounded-xl px-3 py-1.5 font-mono text-xs text-sky-200 outline-none"
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={homepage.stackFooterLeft}
              onChange={(e) => updateHomepage({ stackFooterLeft: e.target.value })}
              className="glass-input rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={homepage.stackFooterRight}
              onChange={(e) => updateHomepage({ stackFooterRight: e.target.value })}
              className="glass-input rounded-xl px-3 py-2 font-mono text-xs text-sky-200 outline-none"
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-white">
            4 Homepage Highlights Tiles
          </h3>
          <div className="space-y-3">
            {homepage.highlights.map((stat, idx) => (
              <div key={idx} className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) => {
                    const next = homepage.highlights.map((h, i) =>
                      i === idx ? { ...h, label: e.target.value } : h,
                    );
                    updateHomepage({ highlights: next });
                  }}
                  placeholder="Label"
                  className="glass-input rounded-xl px-2.5 py-1.5 text-xs text-blue-100 outline-none"
                />
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) => {
                    const next = homepage.highlights.map((h, i) =>
                      i === idx ? { ...h, value: e.target.value } : h,
                    );
                    updateHomepage({ highlights: next });
                  }}
                  placeholder="Value"
                  className="glass-input rounded-xl px-2.5 py-1.5 text-xs font-bold text-white outline-none"
                />
                <input
                  type="text"
                  value={stat.sub}
                  onChange={(e) => {
                    const next = homepage.highlights.map((h, i) =>
                      i === idx ? { ...h, sub: e.target.value } : h,
                    );
                    updateHomepage({ highlights: next });
                  }}
                  placeholder="Subtext"
                  className="glass-input rounded-xl px-2.5 py-1.5 text-xs text-sky-200 outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories & Features Copy */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Categories Section Heading
            </label>
            <input
              type="text"
              value={homepage.categoriesHeading}
              onChange={(e) => updateHomepage({ categoriesHeading: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Categories Subheading
            </label>
            <input
              type="text"
              value={homepage.categoriesSubheading}
              onChange={(e) => updateHomepage({ categoriesSubheading: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {homepage.categories.map((cat, idx) => (
            <div
              key={cat.category}
              className="rounded-xl border border-white/35 bg-white/[0.04] p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-bold text-white">
                  {cat.category}
                </span>
                <input
                  type="text"
                  value={cat.ext}
                  onChange={(e) => {
                    const next = homepage.categories.map((c, i) =>
                      i === idx ? { ...c, ext: e.target.value } : c,
                    );
                    updateHomepage({ categories: next });
                  }}
                  className="glass-input w-24 rounded-lg px-2 py-1 font-mono text-[11px] text-sky-200 outline-none"
                />
              </div>
              <textarea
                rows={2}
                value={cat.description}
                onChange={(e) => {
                  const next = homepage.categories.map((c, i) =>
                    i === idx ? { ...c, description: e.target.value } : c,
                  );
                  updateHomepage({ categories: next });
                }}
                className="glass-input w-full rounded-lg p-2 text-xs text-white outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Features, Workflow, Discord CTA, Storefront Copy */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h3 className="font-display text-base font-bold text-white">
            4 Platform Features
          </h3>
          {homepage.features.map((feat, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/35 bg-white/[0.04] p-3 space-y-2"
            >
              <input
                type="text"
                value={feat.title}
                onChange={(e) => {
                  const next = homepage.features.map((f, i) =>
                    i === idx ? { ...f, title: e.target.value } : f,
                  );
                  updateHomepage({ features: next });
                }}
                className="glass-input w-full rounded-lg px-3 py-1.5 text-xs font-bold text-white outline-none"
              />
              <textarea
                rows={2}
                value={feat.description}
                onChange={(e) => {
                  const next = homepage.features.map((f, i) =>
                    i === idx ? { ...f, description: e.target.value } : f,
                  );
                  updateHomepage({ features: next });
                }}
                className="glass-input w-full rounded-lg p-2 text-xs text-white outline-none"
              />
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-white">
              Discord Community Banner
            </h3>
            <input
              type="text"
              value={homepage.discordBadge}
              onChange={(e) => updateHomepage({ discordBadge: e.target.value })}
              placeholder="Badge"
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={homepage.discordHeading}
              onChange={(e) => updateHomepage({ discordHeading: e.target.value })}
              placeholder="Heading"
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <textarea
              rows={2}
              value={homepage.discordSubheading}
              onChange={(e) => updateHomepage({ discordSubheading: e.target.value })}
              className="glass-input w-full rounded-xl p-2.5 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={homepage.discordButtonText}
              onChange={(e) => updateHomepage({ discordButtonText: e.target.value })}
              placeholder="Button label"
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>

          <div className="glass-panel rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-white">
              User Storefront Hero Copy
            </h3>
            <input
              type="text"
              value={storefront.heroBadge}
              onChange={(e) => updateStorefront({ heroBadge: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={storefront.heroTitle}
              onChange={(e) => updateStorefront({ heroTitle: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
            <textarea
              rows={2}
              value={storefront.heroSubtitle}
              onChange={(e) => updateStorefront({ heroSubtitle: e.target.value })}
              className="glass-input w-full rounded-xl p-2.5 text-xs text-white outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ReviewsFaqEditor({ siteConfig, onUpdateConfig }: CmsEditorProps) {
  const { homepage } = siteConfig;
  const [newRevName, setNewRevName] = useState('');
  const [newRevServer, setNewRevServer] = useState('');
  const [newRevQuote, setNewRevQuote] = useState('');
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  const updateHomepage = (patch: Partial<SiteConfig['homepage']>) => {
    onUpdateConfig({
      ...siteConfig,
      homepage: { ...homepage, ...patch },
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 animate-fade-up">
      {/* Testimonials Manager */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquarePlus className="h-4 w-4 text-sky-300" />
          <h3 className="font-display text-base font-bold text-white">
            Testimonials / Server Reviews ({homepage.testimonials.length})
          </h3>
        </div>

        <div className="space-y-3">
          {homepage.testimonials.map((rev, idx) => (
            <div
              key={rev.id}
              className="rounded-xl border border-white/35 bg-white/[0.04] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={rev.name}
                  onChange={(e) => {
                    const next = homepage.testimonials.map((r, i) =>
                      i === idx ? { ...r, name: e.target.value } : r,
                    );
                    updateHomepage({ testimonials: next });
                  }}
                  className="glass-input flex-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white outline-none"
                />
                <input
                  type="text"
                  value={rev.server}
                  onChange={(e) => {
                    const next = homepage.testimonials.map((r, i) =>
                      i === idx ? { ...r, server: e.target.value } : r,
                    );
                    updateHomepage({ testimonials: next });
                  }}
                  className="glass-input flex-1 rounded-lg px-2.5 py-1 text-xs text-sky-200 outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateHomepage({
                      testimonials: homepage.testimonials.filter((r) => r.id !== rev.id),
                    })
                  }
                  className="rounded-lg border border-rose-400/40 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={rev.quote}
                onChange={(e) => {
                  const next = homepage.testimonials.map((r, i) =>
                    i === idx ? { ...r, quote: e.target.value } : r,
                  );
                  updateHomepage({ testimonials: next });
                }}
                className="glass-input w-full rounded-lg p-2 text-xs text-white outline-none"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/35 bg-white/[0.04] p-3 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
            Add New Review
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={newRevName}
              onChange={(e) => setNewRevName(e.target.value)}
              placeholder="Author name"
              className="glass-input rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={newRevServer}
              onChange={(e) => setNewRevServer(e.target.value)}
              placeholder="Server & version"
              className="glass-input rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
            />
          </div>
          <textarea
            rows={2}
            value={newRevQuote}
            onChange={(e) => setNewRevQuote(e.target.value)}
            placeholder="Review quote..."
            className="glass-input w-full rounded-lg p-2 text-xs text-white outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (!newRevName.trim() || !newRevQuote.trim()) return;
              updateHomepage({
                testimonials: [
                  ...homepage.testimonials,
                  {
                    id: `rev-${Date.now()}`,
                    name: newRevName.trim(),
                    server: newRevServer.trim() || 'Minecraft Network',
                    quote: newRevQuote.trim(),
                  },
                ],
              });
              setNewRevName('');
              setNewRevServer('');
              setNewRevQuote('');
            }}
            className="glass-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 px-3.5 py-2 text-xs font-bold text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Review
          </button>
        </div>
      </div>

      {/* FAQ Manager */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-base font-bold text-white">
          FAQ Accordion Manager ({homepage.faqs.length})
        </h3>

        <div className="space-y-3">
          {homepage.faqs.map((faq, idx) => (
            <div
              key={faq.id}
              className="rounded-xl border border-white/35 bg-white/[0.04] p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={faq.q}
                  onChange={(e) => {
                    const next = homepage.faqs.map((f, i) =>
                      i === idx ? { ...f, q: e.target.value } : f,
                    );
                    updateHomepage({ faqs: next });
                  }}
                  className="glass-input flex-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateHomepage({
                      faqs: homepage.faqs.filter((f) => f.id !== faq.id),
                    })
                  }
                  className="rounded-lg border border-rose-400/40 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.a}
                onChange={(e) => {
                  const next = homepage.faqs.map((f, i) =>
                    i === idx ? { ...f, a: e.target.value } : f,
                  );
                  updateHomepage({ faqs: next });
                }}
                className="glass-input w-full rounded-lg p-2 text-xs text-white outline-none"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/35 bg-white/[0.04] p-3 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
            Add New FAQ Item
          </div>
          <input
            type="text"
            value={newFaqQ}
            onChange={(e) => setNewFaqQ(e.target.value)}
            placeholder="Question..."
            className="glass-input w-full rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
          />
          <textarea
            rows={2}
            value={newFaqA}
            onChange={(e) => setNewFaqA(e.target.value)}
            placeholder="Answer..."
            className="glass-input w-full rounded-lg p-2 text-xs text-white outline-none"
          />
          <button
            type="button"
            onClick={() => {
              if (!newFaqQ.trim() || !newFaqA.trim()) return;
              updateHomepage({
                faqs: [
                  ...homepage.faqs,
                  {
                    id: `faq-${Date.now()}`,
                    q: newFaqQ.trim(),
                    a: newFaqA.trim(),
                  },
                ],
              });
              setNewFaqQ('');
              setNewFaqA('');
            }}
            className="glass-shine inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 px-3.5 py-2 text-xs font-bold text-slate-950"
          >
            <Plus className="h-3.5 w-3.5" />
            Add FAQ
          </button>
        </div>
      </div>
    </div>
  );
}

export function ThemeBrandingEditor({
  siteConfig,
  onUpdateConfig,
  onResetAllCms,
}: CmsEditorProps & { onResetAllCms: () => void }) {
  const { branding, theme } = siteConfig;

  const updateBranding = (patch: Partial<SiteConfig['branding']>) => {
    onUpdateConfig({
      ...siteConfig,
      branding: { ...branding, ...patch },
    });
  };

  const updateTheme = (patch: Partial<SiteConfig['theme']>) => {
    onUpdateConfig({
      ...siteConfig,
      theme: { ...theme, ...patch },
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 animate-fade-up">
      {/* Branding & Discord */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-base font-bold text-white">
          Site Branding & Links
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Brand Name
            </label>
            <input
              type="text"
              value={branding.brandName}
              onChange={(e) => updateBranding({ brandName: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
              Brand Accent
            </label>
            <input
              type="text"
              value={branding.brandAccent}
              onChange={(e) => updateBranding({ brandAccent: e.target.value })}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs text-sky-200 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
            Header Tagline
          </label>
          <input
            type="text"
            value={branding.tagline}
            onChange={(e) => updateBranding({ tagline: e.target.value })}
            className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
          />
        </div>

        <div>
          <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200/75">
            <DiscordIcon className="h-3.5 w-3.5" />
            Discord Invite URL
          </label>
          <input
            type="url"
            value={branding.discordUrl}
            onChange={(e) => updateBranding({ discordUrl: e.target.value })}
            className="glass-input w-full rounded-xl px-3 py-2 font-mono text-xs text-white outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
            Footer Note
          </label>
          <input
            type="text"
            value={branding.footerNote}
            onChange={(e) => updateBranding({ footerNote: e.target.value })}
            className="glass-input w-full rounded-xl px-3 py-2 text-xs text-white outline-none"
          />
        </div>

        {/* Custom Logo Upload */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
            Site Logo
          </label>
          <div className="flex items-center gap-3">
            <img
              src={branding.logoUrl}
              alt="Current logo"
              className="h-12 w-12 rounded-xl border border-white/45 bg-white object-cover"
            />
            <div className="flex-1 space-y-2">
              <input
                type="url"
                value={branding.logoUrl.startsWith('data:') ? '' : branding.logoUrl}
                onChange={(e) => updateBranding({ logoUrl: e.target.value })}
                placeholder="Paste logo URL or upload..."
                className="glass-input w-full rounded-xl px-3 py-1.5 text-xs text-white outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.14]">
                  <ImagePlus className="h-3.5 w-3.5 text-sky-300" />
                  Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) fileToDataUrl(f, (url) => updateBranding({ logoUrl: url }));
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateBranding({ logoUrl: DEFAULT_SITE_CONFIG.branding.logoUrl })
                  }
                  className="rounded-xl border border-white/35 bg-white/[0.04] px-3 py-1.5 text-xs text-blue-100 hover:bg-white/[0.1]"
                >
                  Reset Logo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Background, Transparency & White Outline Controls */}
      <div className="glass-panel rounded-2xl p-5 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-white">
            Background & Glass Appearance
          </h3>
          <button
            type="button"
            onClick={onResetAllCms}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All CMS
          </button>
        </div>

        {/* Background Wallpaper */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
            Global Background Image
          </label>
          <div className="flex items-center gap-3">
            <img
              src={theme.backgroundUrl}
              alt="Background preview"
              className="h-14 w-24 rounded-xl border border-white/40 object-cover"
            />
            <div className="flex-1 space-y-2">
              <input
                type="url"
                value={theme.backgroundUrl.startsWith('data:') ? '' : theme.backgroundUrl}
                onChange={(e) => updateTheme({ backgroundUrl: e.target.value })}
                placeholder="Paste wallpaper URL or upload..."
                className="glass-input w-full rounded-xl px-3 py-1.5 text-xs text-white outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/35 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.14]">
                  <ImagePlus className="h-3.5 w-3.5 text-sky-300" />
                  Upload Wallpaper
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) fileToDataUrl(f, (url) => updateTheme({ backgroundUrl: url }));
                    }}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateTheme({
                      backgroundUrl: DEFAULT_SITE_CONFIG.theme.backgroundUrl,
                    })
                  }
                  className="rounded-xl border border-white/35 bg-white/[0.04] px-3 py-1.5 text-xs text-blue-100 hover:bg-white/[0.1]"
                >
                  Default Forest
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4 rounded-xl border border-white/35 bg-white/[0.04] p-4">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-white">Box Opacity (Transparency)</span>
              <span className="font-mono text-sky-300">
                {theme.glassOpacityPct}% fill ({100 - theme.glassOpacityPct}% transparent)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              value={theme.glassOpacityPct}
              onChange={(e) =>
                updateTheme({ glassOpacityPct: Number(e.target.value) })
              }
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-semibold text-white">White Box Outline Opacity</span>
              <span className="font-mono text-sky-300">{theme.outlineOpacityPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={90}
              value={theme.outlineOpacityPct}
              onChange={(e) =>
                updateTheme({ outlineOpacityPct: Number(e.target.value) })
              }
              className="w-full accent-sky-400 cursor-pointer"
            />
          </div>

          <label className="flex items-center justify-between pt-1 cursor-pointer">
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              Floating Forest Spores Animation
            </span>
            <input
              type="checkbox"
              checked={theme.showSpores}
              onChange={(e) => updateTheme({ showSpores: e.target.checked })}
              className="h-4 w-4 accent-sky-400"
            />
          </label>
        </div>

        {/* Accent Preset */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-blue-200/75">
            Accent Glow Preset
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((presetKey) => {
              const preset = THEME_PRESETS[presetKey];
              const active = theme.preset === presetKey;
              return (
                <button
                  key={presetKey}
                  type="button"
                  onClick={() => updateTheme({ preset: presetKey })}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
                    active
                      ? 'border-white/75 bg-white/[0.12] text-white'
                      : 'border-white/35 bg-white/[0.04] text-blue-100/75 hover:text-white'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full shrink-0"
                    style={{ backgroundColor: preset.accentHex }}
                  />
                  <span className="truncate">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
