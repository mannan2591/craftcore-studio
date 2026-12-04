import { Box, Code2, Cpu, Map as MapIcon, Sliders } from 'lucide-react';
import type { ResourceCategory } from '../types/resource';

const CATEGORY_META: Record<
  ResourceCategory,
  {
    badgeClass: string;
    iconBgClass: string;
    Icon: typeof Box;
  }
> = {
  Setups: {
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
    iconBgClass: 'text-sky-300',
    Icon: Box,
  },
  Plugins: {
    badgeClass: 'bg-blue-500/20 text-blue-200 border-blue-400/35',
    iconBgClass: 'text-blue-300',
    Icon: Cpu,
  },
  Maps: {
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
    iconBgClass: 'text-amber-300',
    Icon: MapIcon,
  },
  Configs: {
    badgeClass: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/35',
    iconBgClass: 'text-indigo-300',
    Icon: Sliders,
  },
  Skripts: {
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/35',
    iconBgClass: 'text-cyan-300',
    Icon: Code2,
  },
};

export function CategoryBadge({
  category,
  size = 'sm',
}: {
  category: ResourceCategory;
  size?: 'sm' | 'md';
}) {
  const { badgeClass, Icon } = CATEGORY_META[category];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium tracking-wide ${badgeClass} ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {category}
    </span>
  );
}
