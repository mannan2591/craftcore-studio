export type ResourceCategory = 'Setups' | 'Plugins' | 'Maps' | 'Configs' | 'Skripts';

export type CategoryFilter = 'All' | ResourceCategory;

export type MinecraftVersion =
  | '1.21.x'
  | '1.20.x'
  | '1.19.x'
  | '1.18.x'
  | 'Universal';

export type PriceFilter = 'all' | 'free' | 'paid';

export type SortOption = 'newest' | 'most_downloaded' | 'top_rated';

export type AppMode = 'user' | 'admin';

export interface ResourceVersion {
  version: string;
  releaseDate: string;
  changelog: string;
  fileName: string;
  fileSize: string;
}

export interface Resource {
  id: string;
  title: string;
  tagline: string;
  category: ResourceCategory;
  author: string;
  version: string;
  mcVersions: MinecraftVersion[];
  isPaid: boolean;
  priceUsd: number | null;
  downloads: number;
  rating: number;
  reviewCount: number;
  fileName: string;
  fileSize: string;
  fileType: string;
  thumbnailUrl: string;
  description: string;
  features: string[];
  installNotes: string;
  dependencies: string[];
  versions: ResourceVersion[];
  createdAt: string;
  updatedAt: string;
  featured?: boolean;
  storedFileId?: string;
  youtubeUrl?: string;
}

export interface ResourceInput {
  title: string;
  tagline: string;
  category: ResourceCategory;
  author: string;
  version: string;
  mcVersions: MinecraftVersion[];
  isPaid: boolean;
  priceUsd: number | null;
  fileName: string;
  fileSize: string;
  fileType: string;
  thumbnailUrl: string;
  description: string;
  features: string[];
  installNotes: string;
  dependencies: string[];
  changelog?: string;
  featured?: boolean;
  youtubeUrl?: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Setups',
  'Plugins',
  'Maps',
  'Configs',
  'Skripts',
];

export const MINECRAFT_VERSIONS: MinecraftVersion[] = [
  '1.21.x',
  '1.20.x',
  '1.19.x',
  '1.18.x',
  'Universal',
];

export const COMMON_DEPENDENCIES = [
  'PlaceholderAPI',
  'Vault',
  'Skript',
  'LuckPerms',
  'ProtocolLib',
  'WorldEdit',
  'ItemsAdder',
  'PacketEvents',
  'Citizens',
  'None',
];
