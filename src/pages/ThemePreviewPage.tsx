import { useMemo, useState, type CSSProperties } from 'react';
import {
  CopyIcon,
  FastForwardIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  RewindIcon,
  ShuffleIcon,
  XIcon,
} from 'lucide-react';
import ColorLegend, {
  DP_TAB_LEGEND,
  LINKED_LIST_LEGEND,
  QUEUE_LEGEND,
  SEARCH_BINARY_LEGEND,
  SORT_BASIC_LEGEND,
  TREE_GRAPH_LEGEND,
} from '@/components/ColorLegend';
import LibraryBackButton from '@/components/LibraryBackButton';
import { ModeToggle } from '@/components/mode-toggle';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { useTheme } from '@/components/ui/theme-provider';
import { toast } from 'sonner';

type BaseId = 'current' | 'neutral' | 'slate' | 'zinc';
type BrandId = 'current' | 'indigo' | 'emerald' | 'blue' | 'violet' | 'rose';
type RadiusId = 'none' | 'sm' | 'default' | 'lg';
type FontId = 'instrument' | 'inter' | 'system';

const BASE_PALETTES: Record<
  BaseId,
  {
    label: string;
    swatch: string;
    light: Record<string, string>;
    dark: Record<string, string>;
  }
> = {
  current: {
    label: 'Warm Paper (Current)',
    swatch: '#f4f1e9',
    light: {},
    dark: {},
  },
  neutral: {
    label: 'Neutral',
    swatch: '#fafafa',
    light: {
      '--background': '#ffffff',
      '--foreground': '#0a0a0a',
      '--card': '#ffffff',
      '--card-foreground': '#0a0a0a',
      '--popover': '#ffffff',
      '--popover-foreground': '#0a0a0a',
      '--secondary': '#f5f5f5',
      '--secondary-foreground': '#171717',
      '--muted': '#f5f5f5',
      '--muted-foreground': '#737373',
      '--border': '#e5e5e5',
      '--input': '#e5e5e5',
      '--shell-bg': '#ffffff',
      '--shell-fg': '#0a0a0a',
      '--panel-bg': '#f5f5f5',
      '--panel-soft': '#e5e5e5',
      '--viz-canvas-bg': '#fafafa',
      '--viz-canvas-border': '#e5e5e5',
      '--viz-item-bg': '#262626',
      '--viz-item-text': '#fafafa',
      '--viz-item-border': '#d4d4d4',
      '--viz-bar-default-bg': '#404040',
      '--viz-bar-default-text': '#fafafa',
      '--viz-search-discard-bg': '#e5e5e5',
      '--viz-search-discard-text': '#737373',
      '--viz-ll-node-bg': '#262626',
      '--viz-ll-node-text': '#fafafa',
      '--box-bg': '#262626',
      '--box-color': '#fafafa',
      '--box-border': '#171717',
      '--btn-neutral-bg': '#f5f5f5',
      '--btn-neutral-fg': '#171717',
      '--edge': '#a3a3a3',
    },
    dark: {
      '--background': '#0a0a0a',
      '--foreground': '#fafafa',
      '--card': '#141414',
      '--card-foreground': '#fafafa',
      '--popover': '#141414',
      '--popover-foreground': '#fafafa',
      '--secondary': '#262626',
      '--secondary-foreground': '#fafafa',
      '--muted': '#262626',
      '--muted-foreground': '#a3a3a3',
      '--border': 'rgba(255, 255, 255, 0.12)',
      '--input': 'rgba(255, 255, 255, 0.15)',
      '--shell-bg': '#0a0a0a',
      '--shell-fg': '#fafafa',
      '--panel-bg': '#141414',
      '--panel-soft': '#262626',
      '--viz-canvas-bg': '#141414',
      '--viz-canvas-border': 'rgba(255, 255, 255, 0.12)',
      '--viz-item-bg': '#262626',
      '--viz-item-text': '#fafafa',
      '--viz-item-border': '#404040',
      '--viz-bar-default-bg': '#404040',
      '--viz-bar-default-text': '#fafafa',
      '--viz-search-discard-bg': '#262626',
      '--viz-search-discard-text': '#737373',
      '--viz-ll-node-bg': '#262626',
      '--viz-ll-node-text': '#fafafa',
      '--box-bg': '#262626',
      '--box-color': '#fafafa',
      '--box-border': '#404040',
      '--btn-neutral-bg': '#262626',
      '--btn-neutral-fg': '#fafafa',
      '--edge': '#525252',
    },
  },
  slate: {
    label: 'Slate',
    swatch: '#0f172a',
    light: {
      '--background': '#f8fafc',
      '--foreground': '#0f172a',
      '--card': '#ffffff',
      '--card-foreground': '#0f172a',
      '--popover': '#ffffff',
      '--popover-foreground': '#0f172a',
      '--secondary': '#e2e8f0',
      '--secondary-foreground': '#0f172a',
      '--muted': '#f1f5f9',
      '--muted-foreground': '#64748b',
      '--border': '#cbd5e1',
      '--input': '#cbd5e1',
      '--shell-bg': '#f8fafc',
      '--shell-fg': '#0f172a',
      '--panel-bg': '#f1f5f9',
      '--panel-soft': '#e2e8f0',
      '--viz-canvas-bg': '#f1f5f9',
      '--viz-canvas-border': '#cbd5e1',
      '--viz-item-bg': '#1e293b',
      '--viz-item-text': '#f8fafc',
      '--viz-item-border': '#cbd5e1',
      '--viz-bar-default-bg': '#334155',
      '--viz-bar-default-text': '#f8fafc',
      '--viz-search-discard-bg': '#cbd5e1',
      '--viz-search-discard-text': '#475569',
      '--viz-ll-node-bg': '#1e293b',
      '--viz-ll-node-text': '#f8fafc',
      '--box-bg': '#1e293b',
      '--box-color': '#f8fafc',
      '--box-border': '#0f172a',
      '--btn-neutral-bg': '#e2e8f0',
      '--btn-neutral-fg': '#0f172a',
      '--edge': '#94a3b8',
    },
    dark: {
      '--background': '#0b1120',
      '--foreground': '#f1f5f9',
      '--card': '#111827',
      '--card-foreground': '#f1f5f9',
      '--popover': '#111827',
      '--popover-foreground': '#f1f5f9',
      '--secondary': '#1e293b',
      '--secondary-foreground': '#f1f5f9',
      '--muted': '#1e293b',
      '--muted-foreground': '#94a3b8',
      '--border': 'rgba(148, 163, 184, 0.18)',
      '--input': 'rgba(148, 163, 184, 0.22)',
      '--shell-bg': '#0b1120',
      '--shell-fg': '#f1f5f9',
      '--panel-bg': '#111827',
      '--panel-soft': '#1e293b',
      '--viz-canvas-bg': '#111827',
      '--viz-canvas-border': 'rgba(148, 163, 184, 0.18)',
      '--viz-item-bg': '#1e293b',
      '--viz-item-text': '#f8fafc',
      '--viz-item-border': '#334155',
      '--viz-bar-default-bg': '#334155',
      '--viz-bar-default-text': '#f8fafc',
      '--viz-search-discard-bg': '#1e293b',
      '--viz-search-discard-text': '#64748b',
      '--viz-ll-node-bg': '#1e293b',
      '--viz-ll-node-text': '#f8fafc',
      '--box-bg': '#1e293b',
      '--box-color': '#f8fafc',
      '--box-border': '#334155',
      '--btn-neutral-bg': '#1e293b',
      '--btn-neutral-fg': '#f1f5f9',
      '--edge': '#475569',
    },
  },
  zinc: {
    label: 'Zinc',
    swatch: '#18181b',
    light: {
      '--background': '#ffffff',
      '--foreground': '#09090b',
      '--card': '#fafafa',
      '--card-foreground': '#09090b',
      '--popover': '#ffffff',
      '--popover-foreground': '#09090b',
      '--secondary': '#f4f4f5',
      '--secondary-foreground': '#18181b',
      '--muted': '#f4f4f5',
      '--muted-foreground': '#71717a',
      '--border': '#e4e4e7',
      '--input': '#e4e4e7',
      '--shell-bg': '#ffffff',
      '--shell-fg': '#09090b',
      '--panel-bg': '#f4f4f5',
      '--panel-soft': '#e4e4e7',
      '--viz-canvas-bg': '#f4f4f5',
      '--viz-canvas-border': '#e4e4e7',
      '--viz-item-bg': '#18181b',
      '--viz-item-text': '#fafafa',
      '--viz-item-border': '#d4d4d8',
      '--viz-bar-default-bg': '#3f3f46',
      '--viz-bar-default-text': '#fafafa',
      '--viz-search-discard-bg': '#e4e4e7',
      '--viz-search-discard-text': '#71717a',
      '--viz-ll-node-bg': '#18181b',
      '--viz-ll-node-text': '#fafafa',
      '--box-bg': '#18181b',
      '--box-color': '#fafafa',
      '--box-border': '#27272a',
      '--btn-neutral-bg': '#f4f4f5',
      '--btn-neutral-fg': '#18181b',
      '--edge': '#a1a1aa',
    },
    dark: {
      '--background': '#09090b',
      '--foreground': '#fafafa',
      '--card': '#121215',
      '--card-foreground': '#fafafa',
      '--popover': '#121215',
      '--popover-foreground': '#fafafa',
      '--secondary': '#27272a',
      '--secondary-foreground': '#fafafa',
      '--muted': '#27272a',
      '--muted-foreground': '#a1a1aa',
      '--border': 'rgba(255, 255, 255, 0.12)',
      '--input': 'rgba(255, 255, 255, 0.16)',
      '--shell-bg': '#09090b',
      '--shell-fg': '#fafafa',
      '--panel-bg': '#121215',
      '--panel-soft': '#27272a',
      '--viz-canvas-bg': '#121215',
      '--viz-canvas-border': 'rgba(255, 255, 255, 0.12)',
      '--viz-item-bg': '#27272a',
      '--viz-item-text': '#fafafa',
      '--viz-item-border': '#3f3f46',
      '--viz-bar-default-bg': '#3f3f46',
      '--viz-bar-default-text': '#fafafa',
      '--viz-search-discard-bg': '#27272a',
      '--viz-search-discard-text': '#71717a',
      '--viz-ll-node-bg': '#27272a',
      '--viz-ll-node-text': '#fafafa',
      '--box-bg': '#27272a',
      '--box-color': '#fafafa',
      '--box-border': '#3f3f46',
      '--btn-neutral-bg': '#27272a',
      '--btn-neutral-fg': '#fafafa',
      '--edge': '#52525b',
    },
  },
};

const BRAND_THEMES: Record<
  BrandId,
  {
    label: string;
    swatch: string;
    light: Record<string, string>;
    dark: Record<string, string>;
  }
> = {
  current: {
    label: 'Specimen (Current)',
    swatch: '#1c7a4a',
    light: {},
    dark: {},
  },
  indigo: {
    label: 'Indigo',
    swatch: '#4f46e5',
    light: {
      '--primary': '#4f46e5',
      '--primary-foreground': '#ffffff',
      '--brand': '#4f46e5',
      '--brand-foreground': '#ffffff',
      '--btn-primary-bg': '#4f46e5',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#059669',
      '--btn-success-fg': '#ffffff',
      '--btn-danger-bg': '#fee2e2',
      '--btn-danger-fg': '#b91c1c',
      '--viz-ptr-bg': '#e0e7ff',
      '--viz-ptr-text': '#3730a3',
      '--viz-bar-checking-bg': '#ef4444',
      '--viz-bar-comparing-bg': '#f59e0b',
      '--viz-bar-comparing-text': '#0f172a',
      '--viz-bar-swapping-bg': '#ec4899',
      '--viz-bar-splitting-bg': '#8b5cf6',
      '--viz-bar-sorted-bg': '#10b981',
      '--viz-bar-sorted-text': '#ffffff',
      '--node': '#4f46e5',
      '--node-stroke': '#3730a3',
      '--node-visited': '#10b981',
      '--node-visited-stroke': '#047857',
      '--node-active': '#f59e0b',
    },
    dark: {
      '--primary': '#818cf8',
      '--primary-foreground': '#0b1120',
      '--brand': '#818cf8',
      '--brand-foreground': '#0b1120',
      '--btn-primary-bg': '#6366f1',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#10b981',
      '--btn-success-fg': '#052e16',
      '--btn-danger-bg': 'rgba(239, 68, 68, 0.16)',
      '--btn-danger-fg': '#fca5a5',
      '--viz-ptr-bg': 'rgba(129, 140, 248, 0.18)',
      '--viz-ptr-text': '#c7d2fe',
      '--viz-bar-checking-bg': '#f87171',
      '--viz-bar-checking-text': '#09090b',
      '--viz-bar-comparing-bg': '#fbbf24',
      '--viz-bar-comparing-text': '#09090b',
      '--viz-bar-swapping-bg': '#f472b6',
      '--viz-bar-swapping-text': '#09090b',
      '--viz-bar-splitting-bg': '#a78bfa',
      '--viz-bar-splitting-text': '#09090b',
      '--viz-bar-sorted-bg': '#34d399',
      '--viz-bar-sorted-text': '#052e16',
      '--node': '#6366f1',
      '--node-stroke': '#818cf8',
      '--node-visited': '#34d399',
      '--node-visited-stroke': '#6ee7b7',
      '--node-active': '#fbbf24',
    },
  },
  emerald: {
    label: 'Emerald',
    swatch: '#10b981',
    light: {
      '--primary': '#059669',
      '--primary-foreground': '#ffffff',
      '--brand': '#059669',
      '--brand-foreground': '#ffffff',
      '--btn-primary-bg': '#059669',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#047857',
      '--btn-success-fg': '#ffffff',
      '--btn-danger-bg': '#ffe4e6',
      '--btn-danger-fg': '#be123c',
      '--viz-ptr-bg': '#d1fae5',
      '--viz-ptr-text': '#065f46',
      '--viz-bar-checking-bg': '#e11d48',
      '--viz-bar-comparing-bg': '#f59e0b',
      '--viz-bar-comparing-text': '#0f172a',
      '--viz-bar-swapping-bg': '#7c3aed',
      '--viz-bar-splitting-bg': '#0284c7',
      '--viz-bar-sorted-bg': '#059669',
      '--viz-bar-sorted-text': '#ffffff',
      '--node': '#059669',
      '--node-stroke': '#047857',
      '--node-visited': '#0284c7',
      '--node-visited-stroke': '#0369a1',
      '--node-active': '#f59e0b',
    },
    dark: {
      '--primary': '#34d399',
      '--primary-foreground': '#052e16',
      '--brand': '#34d399',
      '--brand-foreground': '#052e16',
      '--btn-primary-bg': '#10b981',
      '--btn-primary-fg': '#052e16',
      '--btn-success-bg': '#34d399',
      '--btn-success-fg': '#052e16',
      '--btn-danger-bg': 'rgba(244, 63, 94, 0.16)',
      '--btn-danger-fg': '#fda4af',
      '--viz-ptr-bg': 'rgba(52, 211, 153, 0.16)',
      '--viz-ptr-text': '#a7f3d0',
      '--viz-bar-checking-bg': '#fb7185',
      '--viz-bar-checking-text': '#09090b',
      '--viz-bar-comparing-bg': '#fbbf24',
      '--viz-bar-comparing-text': '#09090b',
      '--viz-bar-swapping-bg': '#a78bfa',
      '--viz-bar-swapping-text': '#09090b',
      '--viz-bar-splitting-bg': '#38bdf8',
      '--viz-bar-splitting-text': '#09090b',
      '--viz-bar-sorted-bg': '#34d399',
      '--viz-bar-sorted-text': '#052e16',
      '--node': '#10b981',
      '--node-stroke': '#34d399',
      '--node-visited': '#38bdf8',
      '--node-visited-stroke': '#7dd3fc',
      '--node-active': '#fbbf24',
    },
  },
  blue: {
    label: 'Cobalt Blue',
    swatch: '#2563eb',
    light: {
      '--primary': '#2563eb',
      '--primary-foreground': '#ffffff',
      '--brand': '#2563eb',
      '--brand-foreground': '#ffffff',
      '--btn-primary-bg': '#2563eb',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#16a34a',
      '--btn-success-fg': '#ffffff',
      '--btn-danger-bg': '#fee2e2',
      '--btn-danger-fg': '#b91c1c',
      '--viz-ptr-bg': '#dbeafe',
      '--viz-ptr-text': '#1d4ed8',
      '--viz-bar-checking-bg': '#ec4899',
      '--viz-bar-comparing-bg': '#f97316',
      '--viz-bar-swapping-bg': '#ef4444',
      '--viz-bar-splitting-bg': '#8b5cf6',
      '--viz-bar-sorted-bg': '#22c55e',
      '--viz-bar-sorted-text': '#ffffff',
      '--node': '#2563eb',
      '--node-stroke': '#1d4ed8',
      '--node-visited': '#22c55e',
      '--node-visited-stroke': '#15803d',
      '--node-active': '#f97316',
    },
    dark: {
      '--primary': '#60a5fa',
      '--primary-foreground': '#09090b',
      '--brand': '#60a5fa',
      '--brand-foreground': '#09090b',
      '--btn-primary-bg': '#3b82f6',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#22c55e',
      '--btn-success-fg': '#052e16',
      '--btn-danger-bg': 'rgba(239, 68, 68, 0.16)',
      '--btn-danger-fg': '#fca5a5',
      '--viz-ptr-bg': 'rgba(96, 165, 250, 0.18)',
      '--viz-ptr-text': '#bfdbfe',
      '--viz-bar-checking-bg': '#f472b6',
      '--viz-bar-checking-text': '#09090b',
      '--viz-bar-comparing-bg': '#fb923c',
      '--viz-bar-comparing-text': '#09090b',
      '--viz-bar-swapping-bg': '#f87171',
      '--viz-bar-swapping-text': '#09090b',
      '--viz-bar-splitting-bg': '#a78bfa',
      '--viz-bar-splitting-text': '#09090b',
      '--viz-bar-sorted-bg': '#4ade80',
      '--viz-bar-sorted-text': '#052e16',
      '--node': '#3b82f6',
      '--node-stroke': '#60a5fa',
      '--node-visited': '#4ade80',
      '--node-visited-stroke': '#86efac',
      '--node-active': '#fb923c',
    },
  },
  violet: {
    label: 'Violet',
    swatch: '#7c3aed',
    light: {
      '--primary': '#7c3aed',
      '--primary-foreground': '#ffffff',
      '--brand': '#7c3aed',
      '--brand-foreground': '#ffffff',
      '--btn-primary-bg': '#7c3aed',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#059669',
      '--btn-success-fg': '#ffffff',
      '--viz-ptr-bg': '#ede9fe',
      '--viz-ptr-text': '#5b21b6',
      '--viz-bar-comparing-bg': '#f59e0b',
      '--viz-bar-sorted-bg': '#10b981',
      '--node': '#7c3aed',
      '--node-stroke': '#5b21b6',
      '--node-visited': '#10b981',
      '--node-active': '#f59e0b',
    },
    dark: {
      '--primary': '#a78bfa',
      '--primary-foreground': '#09090b',
      '--brand': '#a78bfa',
      '--brand-foreground': '#09090b',
      '--btn-primary-bg': '#8b5cf6',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#34d399',
      '--btn-success-fg': '#052e16',
      '--viz-ptr-bg': 'rgba(167, 139, 250, 0.18)',
      '--viz-ptr-text': '#ddd6fe',
      '--viz-bar-comparing-bg': '#fbbf24',
      '--viz-bar-comparing-text': '#09090b',
      '--viz-bar-sorted-bg': '#34d399',
      '--viz-bar-sorted-text': '#052e16',
      '--node': '#8b5cf6',
      '--node-stroke': '#a78bfa',
      '--node-visited': '#34d399',
      '--node-active': '#fbbf24',
    },
  },
  rose: {
    label: 'Rose',
    swatch: '#e11d48',
    light: {
      '--primary': '#e11d48',
      '--primary-foreground': '#ffffff',
      '--brand': '#e11d48',
      '--brand-foreground': '#ffffff',
      '--btn-primary-bg': '#e11d48',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#059669',
      '--btn-success-fg': '#ffffff',
      '--viz-ptr-bg': '#ffe4e6',
      '--viz-ptr-text': '#9f1239',
      '--viz-bar-comparing-bg': '#f59e0b',
      '--viz-bar-sorted-bg': '#10b981',
      '--node': '#e11d48',
      '--node-stroke': '#9f1239',
      '--node-visited': '#10b981',
      '--node-active': '#f59e0b',
    },
    dark: {
      '--primary': '#fb7185',
      '--primary-foreground': '#09090b',
      '--brand': '#fb7185',
      '--brand-foreground': '#09090b',
      '--btn-primary-bg': '#f43f5e',
      '--btn-primary-fg': '#ffffff',
      '--btn-success-bg': '#34d399',
      '--btn-success-fg': '#052e16',
      '--viz-ptr-bg': 'rgba(251, 113, 133, 0.18)',
      '--viz-ptr-text': '#fecdd3',
      '--viz-bar-comparing-bg': '#fbbf24',
      '--viz-bar-comparing-text': '#09090b',
      '--viz-bar-sorted-bg': '#34d399',
      '--viz-bar-sorted-text': '#052e16',
      '--node': '#f43f5e',
      '--node-stroke': '#fb7185',
      '--node-visited': '#34d399',
      '--node-active': '#fbbf24',
    },
  },
};

const RADIUS_OPTIONS: Record<RadiusId, { label: string; value: string }> = {
  none: { label: 'None (0px)', value: '0px' },
  sm: { label: 'Small (0.375rem)', value: '0.375rem' },
  default: { label: 'Default (0.75rem)', value: '0.75rem' },
  lg: { label: 'Large (1rem)', value: '1rem' },
};

const FONT_OPTIONS: Record<FontId, { label: string; value: string }> = {
  instrument: {
    label: 'Instrument Sans',
    value: "'Instrument Sans', ui-sans-serif, system-ui, sans-serif",
  },
  inter: {
    label: 'Inter',
    value: "'Inter', ui-sans-serif, system-ui, sans-serif",
  },
  system: {
    label: 'System UI',
    value: 'system-ui, -apple-system, sans-serif',
  },
};

const ThemePreviewPage = () => {
  const [baseId, setBaseId] = useState<BaseId>('current');
  const [brandId, setBrandId] = useState<BrandId>('current');
  const [radiusId, setRadiusId] = useState<RadiusId>('default');
  const [fontId, setFontId] = useState<FontId>('instrument');
  const [speedVal, setSpeedVal] = useState([75]);
  const [isPlaying, setIsPlaying] = useState(false);

  const { theme } = useTheme();
  const isDark = useMemo(() => {
    if (theme === 'dark') return true;
    if (theme === 'light') return false;
    return typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;
  }, [theme]);

  const mergedVars = useMemo(() => {
    const baseVars = isDark
      ? BASE_PALETTES[baseId].dark
      : BASE_PALETTES[baseId].light;
    const brandVars = isDark
      ? BRAND_THEMES[brandId].dark
      : BRAND_THEMES[brandId].light;

    return {
      ...baseVars,
      ...brandVars,
      '--radius': RADIUS_OPTIONS[radiusId].value,
      '--font-sans': FONT_OPTIONS[fontId].value,
      '--font-mono': FONT_OPTIONS[fontId].value,
    } as Record<string, string>;
  }, [baseId, brandId, radiusId, fontId, isDark]);

  const handleShuffle = () => {
    const bases: BaseId[] = ['neutral', 'slate', 'zinc'];
    const brands: BrandId[] = ['indigo', 'emerald', 'blue', 'violet', 'rose'];
    setBaseId(bases[Math.floor(Math.random() * bases.length)]);
    setBrandId(brands[Math.floor(Math.random() * brands.length)]);
  };

  const handleCopyTokens = () => {
    const modeLabel = isDark ? '.dark' : ':root';
    const lines = Object.entries(mergedVars)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n');
    const block = `${modeLabel} {\n${lines}\n}`;
    navigator.clipboard?.writeText(block);
    toast.success(`Copied ${modeLabel} CSS tokens`);
  };

  return (
    <div
      style={mergedVars as CSSProperties}
      className="flex h-screen w-full overflow-hidden bg-[var(--background)] text-[var(--foreground)] font-sans"
    >
      {/* Left Customizer Sidebar (shadcn /create style) */}
      <aside
        className="w-64 shrink-0 border-r flex flex-col justify-between p-3 gap-3 overflow-y-auto"
        style={{
          background: 'var(--card)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-2">
              <LibraryBackButton />
              <span className="text-xs font-semibold tracking-tight">Theme Studio</span>
            </div>
            <ModeToggle />
          </div>

          {/* Base Color */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--muted-foreground)] px-1">
              Base Color
            </label>
            <Select value={baseId} onValueChange={(v) => setBaseId(v as BaseId)}>
              <SelectTrigger className="w-full h-9 text-xs select-trigger">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full border"
                    style={{
                      background: BASE_PALETTES[baseId].swatch,
                      borderColor: 'var(--border)',
                    }}
                  />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent className="select-content">
                <SelectGroup>
                  {Object.entries(BASE_PALETTES).map(([id, def]) => (
                    <SelectItem key={id} value={id}>
                      {def.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Brand Theme */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--muted-foreground)] px-1">
              Brand / Accent
            </label>
            <Select value={brandId} onValueChange={(v) => setBrandId(v as BrandId)}>
              <SelectTrigger className="w-full h-9 text-xs select-trigger">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3.5 w-3.5 rounded-full border"
                    style={{
                      background: BRAND_THEMES[brandId].swatch,
                      borderColor: 'var(--border)',
                    }}
                  />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent className="select-content">
                <SelectGroup>
                  {Object.entries(BRAND_THEMES).map(([id, def]) => (
                    <SelectItem key={id} value={id}>
                      {def.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Font */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--muted-foreground)] px-1">
              Font
            </label>
            <Select value={fontId} onValueChange={(v) => setFontId(v as FontId)}>
              <SelectTrigger className="w-full h-9 text-xs select-trigger">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="select-content">
                <SelectGroup>
                  {Object.entries(FONT_OPTIONS).map(([id, def]) => (
                    <SelectItem key={id} value={id}>
                      {def.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {/* Radius */}
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[var(--muted-foreground)] px-1">
              Radius
            </label>
            <Select value={radiusId} onValueChange={(v) => setRadiusId(v as RadiusId)}>
              <SelectTrigger className="w-full h-9 text-xs select-trigger">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="select-content">
                <SelectGroup>
                  {Object.entries(RADIUS_OPTIONS).map(([id, def]) => (
                    <SelectItem key={id} value={id}>
                      {def.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => {
              setBaseId('current');
              setBrandId('current');
              setRadiusId('default');
              setFontId('instrument');
            }}
            className="btn-neutral w-full justify-center"
          >
            Reset to Current
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="btn-neutral w-full justify-center gap-1.5"
          >
            <ShuffleIcon className="size-3.5" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={handleCopyTokens}
            className="btn-primary w-full justify-center gap-1.5"
          >
            <CopyIcon className="size-3.5" />
            Copy {isDark ? 'Dark' : 'Light'} CSS
          </button>
        </div>
      </aside>

      {/* Right Bento Canvas */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div
          className="rounded-xl border p-4 md:p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          style={{
            background: 'var(--background)',
            borderColor: 'var(--border)',
            borderRadius: 'var(--radius)',
          }}
        >
          {/* Card 1: Toolbar, Inputs & Buttons */}
          <div
            className="rounded-xl border p-4 flex flex-col justify-between gap-4"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div>
              <h2 className="text-sm font-semibold">Toolbar & Actions</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                SharedLayout header controls across visualizers
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Input defaultValue="42, 17, 9" className="input flex-1" aria-label="Values" />
                <Select defaultValue="quick">
                  <SelectTrigger className="w-36 select-trigger h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="select-content">
                    <SelectGroup>
                      <SelectItem value="bubble">Bubble Sort</SelectItem>
                      <SelectItem value="merge">Merge Sort</SelectItem>
                      <SelectItem value="quick">Quick Sort</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button type="button" className="btn-primary w-full">
                  Insert (.btn-primary)
                </button>
                <button type="button" className="btn-success w-full">
                  Run (.btn-success)
                </button>
                <button type="button" className="btn-neutral w-full">
                  Random (.btn-neutral)
                </button>
                <button type="button" className="btn-danger w-full">
                  Clear (.btn-danger)
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Sorting Bars */}
          <div
            className="rounded-xl border p-4 flex flex-col justify-between gap-3"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div>
              <h2 className="text-sm font-semibold">Sorting Visualizer</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Default, checking, comparing, swapping & sorted bars
              </p>
            </div>

            <div
              className="h-36 rounded-lg border flex items-end justify-center gap-2 p-3"
              style={{
                background: 'var(--viz-canvas-bg)',
                borderColor: 'var(--viz-canvas-border)',
              }}
            >
              {[
                { h: 48, bg: 'var(--viz-bar-default-bg)', fg: 'var(--viz-bar-default-text)' },
                { h: 78, bg: 'var(--viz-bar-checking-bg)', fg: 'var(--viz-bar-checking-text)' },
                { h: 64, bg: 'var(--viz-bar-comparing-bg)', fg: 'var(--viz-bar-comparing-text)' },
                { h: 96, bg: 'var(--viz-bar-swapping-bg)', fg: 'var(--viz-bar-swapping-text)' },
                { h: 72, bg: 'var(--viz-bar-splitting-bg)', fg: 'var(--viz-bar-splitting-text)' },
                { h: 112, bg: 'var(--viz-bar-sorted-bg)', fg: 'var(--viz-bar-sorted-text)' },
              ].map((b, i) => (
                <div
                  key={i}
                  className="w-8 rounded-t flex items-start justify-center pt-1 text-[11px] font-semibold tabular-nums"
                  style={{ height: b.h, background: b.bg, color: b.fg }}
                >
                  {b.h}
                </div>
              ))}
            </div>
            <ColorLegend entries={SORT_BASIC_LEGEND} className="py-0 px-0" />
          </div>

          {/* Card 3: DP Array + Arrows */}
          <div
            className="rounded-xl border p-4 flex flex-col justify-between gap-3"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div>
              <h2 className="text-sm font-semibold">1D DP Tabulation</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Contiguous cells, straight dependency arrows & expression
              </p>
            </div>

            <div className="flex flex-col items-center">
              <svg width={240} height={28} viewBox="0 0 240 28">
                <path
                  d="M 120 26 L 120 8 L 168 8 L 168 22"
                  fill="none"
                  stroke="var(--viz-bar-comparing-bg)"
                  strokeWidth={2}
                />
              </svg>
              <div
                className="flex rounded-lg border overflow-hidden"
                style={{ borderColor: 'var(--viz-item-border)' }}
              >
                {[
                  { v: 1, bg: 'var(--viz-bar-default-bg)', fg: 'var(--viz-bar-default-text)' },
                  { v: 2, bg: 'var(--viz-bar-comparing-bg)', fg: 'var(--viz-bar-comparing-text)' },
                  { v: 3, bg: 'var(--viz-bar-comparing-bg)', fg: 'var(--viz-bar-comparing-text)' },
                  { v: 5, bg: 'var(--viz-bar-sorted-bg)', fg: 'var(--viz-bar-sorted-text)' },
                  { v: 0, bg: 'var(--viz-bar-default-bg)', fg: 'var(--viz-bar-default-text)' },
                ].map((c, i) => (
                  <div
                    key={i}
                    className="w-12 h-12 flex items-center justify-center text-sm font-bold tabular-nums"
                    style={{
                      background: c.bg,
                      color: c.fg,
                      borderRight: i < 4 ? '1px solid var(--viz-item-border)' : 'none',
                    }}
                  >
                    {c.v}
                  </div>
                ))}
              </div>
              <svg width={240} height={28} viewBox="0 0 240 28">
                <path
                  d="M 72 2 L 72 20 L 168 20 L 168 6"
                  fill="none"
                  stroke="var(--viz-bar-comparing-bg)"
                  strokeWidth={2}
                />
              </svg>
              <span
                className="rounded px-2.5 py-1 text-xs font-semibold tabular-nums"
                style={{ background: 'var(--viz-ptr-bg)', color: 'var(--viz-ptr-text)' }}
              >
                dp[3] = dp[2] + dp[1] = 3 + 2 = 5
              </span>
            </div>
            <ColorLegend entries={DP_TAB_LEGEND} className="py-0 px-0" />
          </div>

          {/* Card 4: Tree & Graph SVG */}
          <div
            className="rounded-xl border p-4 flex flex-col justify-between gap-3"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div>
              <h2 className="text-sm font-semibold">Tree & Graph</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                SVG nodes, active traversal & visited states
              </p>
            </div>
            <div
              className="rounded-lg border p-3 flex justify-center"
              style={{
                background: 'var(--viz-canvas-bg)',
                borderColor: 'var(--viz-canvas-border)',
              }}
            >
              <svg width={240} height={110} viewBox="0 0 240 110">
                <line x1="120" y1="24" x2="64" y2="82" stroke="var(--edge)" strokeWidth={2} />
                <line x1="120" y1="24" x2="176" y2="82" stroke="var(--edge)" strokeWidth={2} />
                <circle cx="120" cy="24" r="19" fill="var(--node-visited)" stroke="var(--node-visited-stroke)" strokeWidth={2} />
                <text x="120" y="28" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">10</text>
                <circle cx="64" cy="82" r="19" fill="var(--node-active)" stroke="var(--node-active)" strokeWidth={2} />
                <text x="64" y="86" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">5</text>
                <circle cx="176" cy="82" r="19" fill="var(--node)" stroke="var(--node-stroke)" strokeWidth={2} />
                <text x="176" y="86" textAnchor="middle" fill="var(--text)" fontSize="12" fontWeight="700">15</text>
              </svg>
            </div>
            <ColorLegend entries={TREE_GRAPH_LEGEND} className="py-0 px-0" />
          </div>

          {/* Card 5: Queue, Stack & Linked List */}
          <div
            className="rounded-xl border p-4 flex flex-col justify-between gap-3"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div>
              <h2 className="text-sm font-semibold">Queue & Linked List</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                FIFO boxes, HEAD pointer & next-node links
              </p>
            </div>

            <div
              className="rounded-lg border p-3 space-y-3"
              style={{
                background: 'var(--viz-canvas-bg)',
                borderColor: 'var(--viz-canvas-border)',
              }}
            >
              <div className="flex items-center justify-center gap-2">
                {[
                  { v: 10, bg: 'var(--viz-bar-sorted-bg)', fg: 'var(--viz-bar-sorted-text)' },
                  { v: 24, bg: 'var(--box-bg)', fg: 'var(--box-color)' },
                  { v: 38, bg: 'var(--box-bg)', fg: 'var(--box-color)' },
                  { v: 45, bg: 'var(--viz-bar-checking-bg)', fg: 'var(--viz-bar-checking-text)' },
                ].map((q) => (
                  <div
                    key={q.v}
                    className="w-10 h-10 rounded border flex items-center justify-center text-xs font-bold tabular-nums"
                    style={{ background: q.bg, color: q.fg, borderColor: 'var(--box-border)' }}
                  >
                    {q.v}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-2">
                <span
                  className="rounded px-2 py-0.5 text-[11px] font-semibold"
                  style={{ background: 'var(--viz-ptr-bg)', color: 'var(--viz-ptr-text)' }}
                >
                  HEAD
                </span>
                {[12, 29].map((v) => (
                  <div
                    key={v}
                    className="flex rounded border overflow-hidden text-xs font-semibold tabular-nums"
                    style={{
                      background: 'var(--viz-ll-node-bg)',
                      color: 'var(--viz-ll-node-text)',
                      borderColor: 'var(--viz-item-border)',
                    }}
                  >
                    <span className="px-2.5 py-1">{v}</span>
                    <span className="px-2 py-1 border-l" style={{ borderColor: 'var(--viz-ll-divider)' }}>
                      →
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <ColorLegend entries={QUEUE_LEGEND} className="py-0 px-0" />
              <ColorLegend entries={LINKED_LIST_LEGEND} className="py-0 px-0" />
            </div>
          </div>

          {/* Card 6: Search, FloatingHelper & ControllerFooter */}
          <div
            className="rounded-xl border p-4 flex flex-col justify-between gap-3"
            style={{
              background: 'var(--card)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
            }}
          >
            <div>
              <h2 className="text-sm font-semibold">Search, Helper & Playback</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Binary search states, FloatingHelper card & footer controls
              </p>
            </div>

            {/* Search cells */}
            <div className="flex items-center justify-center gap-1.5">
              {[
                { v: 2, bg: 'var(--viz-search-discard-bg)', fg: 'var(--viz-search-discard-text)' },
                { v: 7, bg: 'var(--viz-search-checking-bg)', fg: 'var(--viz-search-checking-text)' },
                { v: 14, bg: 'var(--viz-search-found-bg)', fg: 'var(--viz-search-found-text)' },
                { v: 21, bg: 'var(--viz-search-default-bg)', fg: 'var(--viz-search-default-text)' },
              ].map((s) => (
                <div
                  key={s.v}
                  className="w-10 h-10 rounded flex items-center justify-center text-xs font-bold tabular-nums"
                  style={{ background: s.bg, color: s.fg }}
                >
                  {s.v}
                </div>
              ))}
            </div>
            <ColorLegend entries={SEARCH_BINARY_LEGEND} className="py-0 px-0" />

            {/* FloatingHelper specimen */}
            <div
              className="rounded-lg border p-2.5 text-xs space-y-1"
              style={{
                background: 'var(--popover)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="flex items-center justify-between text-[11px] text-[var(--muted-foreground)]">
                <span className="font-medium">Step Explanation</span>
                <XIcon className="size-3" />
              </div>
              <p className="text-[var(--foreground)]">
                dp[3] = dp[2] + dp[1] = 3 + 2 = 5 ways.
              </p>
            </div>

            {/* ControllerFooter specimen */}
            <div
              className="flex items-center justify-between gap-2 pt-2 border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSpeedVal([Math.max(25, speedVal[0] - 25)])}
                  className="controller-btn"
                  aria-label="Decrease speed"
                >
                  <MinusIcon className="size-3" />
                </button>
                <Slider
                  value={speedVal}
                  onValueChange={setSpeedVal}
                  min={25}
                  max={300}
                  step={5}
                  className="w-20 controller-slider"
                />
                <button
                  type="button"
                  onClick={() => setSpeedVal([Math.min(300, speedVal[0] + 25)])}
                  className="controller-btn"
                  aria-label="Increase speed"
                >
                  <PlusIcon className="size-3" />
                </button>
                <span className="text-[11px] tabular-nums text-[var(--muted-foreground)]">
                  {(speedVal[0] / 100).toFixed(2)}x
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button type="button" className="controller-btn" aria-label="Prev">
                  <RewindIcon className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="controller-btn"
                  aria-label="Play/Pause"
                >
                  {isPlaying ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}
                </button>
                <button type="button" className="controller-btn" aria-label="Next">
                  <FastForwardIcon className="size-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ThemePreviewPage;
