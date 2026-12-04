import type { ResourceCategory } from '../types/resource';

export interface BannerPreset {
  id: string;
  label: string;
  category: ResourceCategory;
  url: string;
}

export const CATEGORY_ARTWORK_URLS: Record<ResourceCategory, string> = {
  Setups: '/images/cat-setups.jpg',
  Plugins: '/images/cat-plugins.jpg',
  Maps: '/images/cat-maps.jpg',
  Configs: '/images/cat-configs.jpg',
  Skripts: '/images/cat-skripts.jpg',
};

export const BANNER_PRESETS: BannerPreset[] = [
  {
    id: 'preset-setup',
    label: 'Floating Citadel Setup',
    category: 'Setups',
    url: CATEGORY_ARTWORK_URLS.Setups,
  },
  {
    id: 'preset-plugin',
    label: 'Arcane Crate Engine',
    category: 'Plugins',
    url: CATEGORY_ARTWORK_URLS.Plugins,
  },
  {
    id: 'preset-map',
    label: 'Fjord Fortress World',
    category: 'Maps',
    url: CATEGORY_ARTWORK_URLS.Maps,
  },
  {
    id: 'preset-config',
    label: 'Holographic Config UI',
    category: 'Configs',
    url: CATEGORY_ARTWORK_URLS.Configs,
  },
  {
    id: 'preset-skript',
    label: 'Redstone Vault Skript',
    category: 'Skripts',
    url: CATEGORY_ARTWORK_URLS.Skripts,
  },
];
