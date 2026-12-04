import type { ShowcaseVideo, ShowcaseVideoInput } from '../types/video';

const VIDEOS_STORAGE_KEY = 'craftcore_studio_videos_v1';
const SETTINGS_STORAGE_KEY = 'craftcore_studio_settings_v1';

export interface StudioSettings {
  discordUrl: string;
}

export const DEFAULT_SETTINGS: StudioSettings = {
  discordUrl: 'https://discord.gg/3EQx4VRuYY',
};

export const STARTER_VIDEOS: ShowcaseVideo[] = [
  {
    id: 'vid-skyblock-tour',
    title: 'AetherSkyblock v4.2 — Full Server & Island Tour',
    category: 'Setups',
    youtubeUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
    description:
      'Walkthrough of the custom floating spawn, crystal crates, minion economy, and 20 TPS Paper tuning.',
    duration: '06:42',
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'vid-vortex-crates',
    title: 'VortexCrates — 3D Packet Animations Showcase',
    category: 'Plugins',
    youtubeUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    description:
      'Preview all 5 client-side packet crate animations, virtual key menus, and live reward odds.',
    duration: '04:15',
    createdAt: '2026-12-02T12:00:00Z',
  },
  {
    id: 'vid-emerald-citadel',
    title: 'Emerald Citadel — 500x500 Hub Cinematic & Paste Guide',
    category: 'Maps',
    youtubeUrl: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
    description:
      'Flyover of the floating citadel, crate pavilion, NPC alcoves, and FAWE schematic pasting.',
    duration: '03:50',
    createdAt: '2026-12-03T15:00:00Z',
  },
];

export const videoService = {
  listVideos(): ShowcaseVideo[] {
    try {
      const raw = localStorage.getItem(VIDEOS_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(STARTER_VIDEOS));
        return STARTER_VIDEOS;
      }
      const parsed = JSON.parse(raw) as ShowcaseVideo[];
      return Array.isArray(parsed) ? parsed : STARTER_VIDEOS;
    } catch {
      return STARTER_VIDEOS;
    }
  },

  addVideo(input: ShowcaseVideoInput): ShowcaseVideo {
    const existing = this.listVideos();
    const created: ShowcaseVideo = {
      ...input,
      id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...existing];
    try {
      localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    return created;
  },

  deleteVideo(id: string): ShowcaseVideo[] {
    const next = this.listVideos().filter((v) => v.id !== id);
    try {
      localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
    return next;
  },

  resetStarterVideos(): ShowcaseVideo[] {
    try {
      localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(STARTER_VIDEOS));
    } catch {
      // Ignore storage errors
    }
    return STARTER_VIDEOS;
  },
};

export const studioSettingsService = {
  getSettings(): StudioSettings {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw) as Partial<StudioSettings>;
      const savedUrl = parsed.discordUrl?.trim();
      if (!savedUrl || savedUrl === 'https://discord.gg/craftcore') {
        return DEFAULT_SETTINGS;
      }
      return {
        discordUrl: savedUrl,
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: StudioSettings): StudioSettings {
    const normalized: StudioSettings = {
      discordUrl: settings.discordUrl.trim() || DEFAULT_SETTINGS.discordUrl,
    };
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage errors
    }
    return normalized;
  },
};
