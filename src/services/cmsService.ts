import type { SiteConfig, ThemePresetId } from '../types/cms';

const CMS_STORAGE_KEY = 'craftcore_studio_cms_v1';
const SETTINGS_STORAGE_KEY = 'craftcore_studio_settings_v1';

export const THEME_PRESETS: Record<
  ThemePresetId,
  {
    label: string;
    accentHex: string;
    accentSecondaryHex: string;
    glowRgba: string;
  }
> = {
  cobalt: {
    label: 'Enchanted Blue (Default)',
    accentHex: '#38bdf8',
    accentSecondaryHex: '#818cf8',
    glowRgba: 'rgba(56, 189, 248, 0.4)',
  },
  amethyst: {
    label: 'CraftCore Purple',
    accentHex: '#a855f7',
    accentSecondaryHex: '#6366f1',
    glowRgba: 'rgba(168, 85, 247, 0.4)',
  },
  emerald: {
    label: 'Emerald Creeper',
    accentHex: '#34d399',
    accentSecondaryHex: '#22d3ee',
    glowRgba: 'rgba(52, 211, 153, 0.4)',
  },
  amber: {
    label: 'Lantern Gold',
    accentHex: '#fbbf24',
    accentSecondaryHex: '#f97316',
    glowRgba: 'rgba(251, 191, 36, 0.4)',
  },
};

function getLegacyDiscordUrl(): string | null {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { discordUrl?: string };
    const url = parsed.discordUrl?.trim();
    if (!url || url === 'https://discord.gg/craftcore') return null;
    return url;
  } catch {
    return null;
  }
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  branding: {
    brandName: 'CraftCore',
    brandAccent: 'Studio',
    tagline: 'Minecraft Resource Hub',
    logoUrl: '/images/craftcore-logo.png',
    discordUrl: 'https://discord.gg/3EQx4VRuYY',
    footerNote: 'Enchanted Glass Edition',
  },
  theme: {
    backgroundUrl: '/images/craftcore-forest-bg.jpg',
    glassOpacityPct: 5,
    outlineOpacityPct: 42,
    showSpores: true,
    preset: 'cobalt',
  },
  homepage: {
    heroBadge: 'Next-Gen Minecraft Resource Hub & Storefront',
    heroTitlePrefix: 'Build, Launch & Scale Your',
    heroTitleHighlight: 'Minecraft Server',
    heroTitleSuffix: 'Faster.',
    heroSubtitle:
      'CraftCore Studio brings together verified Server Setups, high-FPS Plugins, custom WorldPainter Maps, cohesive HEX Config packs, and clean Skripts—engineered for modern Paper, Purpur, and Folia networks.',
    heroPrimaryCta: 'Sign In to Access Catalog',
    heroSecondaryCta: 'Create Free Account',
    stackCardTitle: 'CRAFTCORE_STUDIO // v2.0',
    stackVersionBadge: 'MC 1.18 – 1.21.x',
    stackFooterLeft: 'Zero-bloat curated packages',
    stackFooterRight: '20 TPS Ready',
    stackItems: [
      { label: 'Paper / Purpur Setups', tag: '.zip' },
      { label: 'Packet & Async Plugins', tag: '.jar' },
      { label: 'Citadel Builds & Worlds', tag: '.schem' },
      { label: 'DeluxeMenus & TAB UI', tag: '.yml' },
      { label: 'Lightweight Automation', tag: '.sk' },
    ],
    highlights: [
      { label: 'Engine Support', value: 'Paper · Folia', sub: '1.18.x – 1.21.x Ready' },
      { label: 'Target Performance', value: '20.0 TPS', sub: 'Async & Spark tuned' },
      { label: 'Showcase Videos', value: 'YouTube HD', sub: 'Live video walkthroughs' },
      { label: 'Community Hub', value: 'Discord Live', sub: 'Support & updates' },
    ],
    categoriesHeading: 'Five Core Minecraft Categories',
    categoriesSubheading:
      'Everything a server administrator needs—organized cleanly by package type.',
    categories: [
      {
        category: 'Setups',
        ext: '.zip',
        description:
          'Turnkey Skyblock, SMP, and network cores pre-tuned for 20 TPS Paper/Purpur servers.',
      },
      {
        category: 'Plugins',
        ext: '.jar',
        description:
          'Packet-based crate engines, async chunk profilers, and instanced boss dungeon APIs.',
      },
      {
        category: 'Maps',
        ext: '.schem / .zip',
        description:
          'Hand-crafted 500x500 hub schematics and 4K WorldPainter custom survival worlds.',
      },
      {
        category: 'Configs',
        ext: '.yml',
        description:
          'Cohesive HEX-colored DeluxeMenus, TAB scoreboards, and ItemsAdder/Oraxen HUD packs.',
      },
      {
        category: 'Skripts',
        ext: '.sk',
        description:
          'Lightweight, zero-bloat Skript modules for player bounties, staff freeze, and vanish.',
      },
    ],
    videosBadge: 'YouTube Showcases & Tutorials',
    videosHeading: 'Watch Builds & Plugins in Action',
    videosSubheading:
      'Preview our uploaded YouTube walkthroughs, server tours, and setup demonstrations.',
    featuresHeading: 'Built for Modern Server Owners',
    featuresSubheading:
      'Clean role separation, real package downloads, and zero forum clutter.',
    features: [
      {
        title: 'Version-Checked Packages',
        description:
          'Filter instantly across Minecraft 1.21.x, 1.20.x, 1.19.x, and Universal builds with explicit dependency tags.',
      },
      {
        title: 'Clear Setup Guides & Changelogs',
        description:
          'Every listing includes markdown installation instructions, required plugins like PlaceholderAPI/Vault, and version history.',
      },
      {
        title: 'Instant Package Downloads',
        description:
          'Download .zip, .jar, .sk, .yml, and .schem files directly with live download tracking and version selection.',
      },
      {
        title: 'Dedicated Admin Studio',
        description:
          'Role-separated creator console for publishing updates, YouTube showcases, and editing every section of the site.',
      },
    ],
    testimonialsHeading: 'Trusted by Network Builders',
    testimonials: [
      {
        id: 'rev-1',
        name: 'AidenVortex',
        server: 'SkyRealms Network • 180+ Players',
        quote:
          'AetherSkyblock cut our launch prep from three weeks down to one afternoon. Zero console errors and steady 20 TPS.',
      },
      {
        id: 'rev-2',
        name: 'NovaKits',
        server: 'ObsidianPvP • 1.21.x Paper',
        quote:
          'VortexCrates and the DeluxeMenus dark UI pack matched out of the box. Our players love the 3D animations.',
      },
      {
        id: 'rev-3',
        name: 'KieranMC',
        server: 'FrostSMP • Survival Community',
        quote:
          'Having dependencies, install steps, and YouTube previews all in one clean hub saves so much trial and error.',
      },
    ],
    workflowHeading: 'How CraftCore Studio Works',
    workflowSubheading:
      'From account sign-in to live server deployment in three steps.',
    workflowSteps: [
      {
        step: '01',
        title: 'Sign In or Sign Up',
        text: 'Authenticate with Google OAuth or email. Players get Storefront access; admins unlock the Admin Console.',
      },
      {
        step: '02',
        title: 'Filter & Inspect Details',
        text: 'Search by Minecraft version, dependencies, and pricing, then review install instructions and YouTube demos.',
      },
      {
        step: '03',
        title: 'Download & Deploy',
        text: 'Download clean .zip, .jar, .sk, .yml, or .schem packages directly into your Paper or Purpur server.',
      },
    ],
    faqHeading: 'Frequently Asked Questions',
    faqs: [
      {
        id: 'faq-1',
        q: 'How do I get access to download resources?',
        a: 'Create a free Player account via Sign Up (or sign in with Google once Supabase is connected). You immediately unlock the User Storefront to filter, preview, and download packages.',
      },
      {
        id: 'faq-2',
        q: 'Which Minecraft server engines are supported?',
        a: 'Resources target Paper, Purpur, Spigot, and Folia across 1.18.x through 1.21.x, plus Universal schematics, configs, and Skripts.',
      },
      {
        id: 'faq-3',
        q: 'Can regular users upload files or edit the catalog?',
        a: 'No. Only authenticated Admin accounts have access to the dedicated Admin Page to publish, edit, delete, or customize site content.',
      },
      {
        id: 'faq-4',
        q: 'Where can I get setup help or request custom packs?',
        a: 'Join our Discord server using the Discord button in the header or community banner below for live support, update pings, and custom setup requests.',
      },
    ],
    discordBadge: 'Official CraftCore Discord',
    discordHeading: 'Join Our Server Owners & Creators on Discord',
    discordSubheading:
      'Get instant release notifications, troubleshooting help, custom setup quotes, and sneak peeks of upcoming plugins and maps.',
    discordButtonText: 'Join Discord Server',
  },
  storefront: {
    heroBadge: 'Curated Minecraft Server Marketplace & Resource Hub',
    heroTitle: 'Explore Server-Ready Minecraft Resources',
    heroSubtitle:
      'Browse verified Setups, high-FPS Paper Plugins, custom WorldPainter Maps, HEX Config suites, and lightweight Skripts ready for instant deployment.',
  },
};

export function applyThemeCssVars(config: SiteConfig): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const glassAlpha = Math.min(0.45, Math.max(0.01, config.theme.glassOpacityPct / 100));
  const outlineAlpha = Math.min(0.95, Math.max(0.1, config.theme.outlineOpacityPct / 100));
  const preset = THEME_PRESETS[config.theme.preset] ?? THEME_PRESETS.cobalt;

  root.style.setProperty('--cc-glass-alpha', glassAlpha.toFixed(3));
  root.style.setProperty('--cc-outline-alpha', outlineAlpha.toFixed(3));
  root.style.setProperty('--cc-accent', preset.accentHex);
  root.style.setProperty('--cc-accent-secondary', preset.accentSecondaryHex);
  root.style.setProperty('--cc-accent-glow', preset.glowRgba);
}

export const cmsService = {
  getConfig(): SiteConfig {
    try {
      const raw = localStorage.getItem(CMS_STORAGE_KEY);
      if (!raw) {
        const legacyDiscord = getLegacyDiscordUrl();
        if (legacyDiscord) {
          return {
            ...DEFAULT_SITE_CONFIG,
            branding: {
              ...DEFAULT_SITE_CONFIG.branding,
              discordUrl: legacyDiscord,
            },
          };
        }
        return DEFAULT_SITE_CONFIG;
      }
      const parsed = JSON.parse(raw) as Partial<SiteConfig>;
      return {
        branding: { ...DEFAULT_SITE_CONFIG.branding, ...(parsed.branding ?? {}) },
        theme: { ...DEFAULT_SITE_CONFIG.theme, ...(parsed.theme ?? {}) },
        homepage: { ...DEFAULT_SITE_CONFIG.homepage, ...(parsed.homepage ?? {}) },
        storefront: { ...DEFAULT_SITE_CONFIG.storefront, ...(parsed.storefront ?? {}) },
      };
    } catch {
      return DEFAULT_SITE_CONFIG;
    }
  },

  saveConfig(next: SiteConfig): SiteConfig {
    try {
      localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(next));
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ discordUrl: next.branding.discordUrl }),
      );
    } catch {
      // Ignore storage errors
    }
    applyThemeCssVars(next);
    return next;
  },

  resetConfig(): SiteConfig {
    try {
      localStorage.removeItem(CMS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    applyThemeCssVars(DEFAULT_SITE_CONFIG);
    return DEFAULT_SITE_CONFIG;
  },
};
