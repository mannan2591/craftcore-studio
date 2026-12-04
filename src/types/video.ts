import type { ResourceCategory } from './resource';

export interface ShowcaseVideo {
  id: string;
  title: string;
  category: ResourceCategory;
  youtubeUrl: string;
  description: string;
  duration: string;
  createdAt: string;
}

export interface ShowcaseVideoInput {
  title: string;
  category: ResourceCategory;
  youtubeUrl: string;
  description: string;
  duration: string;
}
