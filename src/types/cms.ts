import type { ResourceCategory } from './resource';

export type ThemePresetId = 'cobalt' | 'amethyst' | 'emerald' | 'amber';

export interface HeroStackItem {
  label: string;
  tag: string;
}

export interface HighlightStat {
  label: string;
  value: string;
  sub: string;
}

export interface CategoryCopy {
  category: ResourceCategory;
  ext: string;
  description: string;
}

export interface FeatureCopy {
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  server: string;
  quote: string;
}

export interface WorkflowStep {
  step: string;
  title: string;
  text: string;
}

export interface FaqItem {
  id: string;
  q: string;
  a: string;
}

export interface SiteConfig {
  branding: {
    brandName: string;
    brandAccent: string;
    tagline: string;
    logoUrl: string;
    discordUrl: string;
    footerNote: string;
  };
  theme: {
    backgroundUrl: string;
    glassOpacityPct: number; // 0-30, default 5 (95% transparent)
    outlineOpacityPct: number; // 10-90, default 42
    showSpores: boolean;
    preset: ThemePresetId;
  };
  homepage: {
    heroBadge: string;
    heroTitlePrefix: string;
    heroTitleHighlight: string;
    heroTitleSuffix: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    stackCardTitle: string;
    stackVersionBadge: string;
    stackFooterLeft: string;
    stackFooterRight: string;
    stackItems: HeroStackItem[];
    highlights: HighlightStat[];
    categoriesHeading: string;
    categoriesSubheading: string;
    categories: CategoryCopy[];
    videosBadge: string;
    videosHeading: string;
    videosSubheading: string;
    featuresHeading: string;
    featuresSubheading: string;
    features: FeatureCopy[];
    testimonialsHeading: string;
    testimonials: TestimonialItem[];
    workflowHeading: string;
    workflowSubheading: string;
    workflowSteps: WorkflowStep[];
    faqHeading: string;
    faqs: FaqItem[];
    discordBadge: string;
    discordHeading: string;
    discordSubheading: string;
    discordButtonText: string;
  };
  storefront: {
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
  };
}
