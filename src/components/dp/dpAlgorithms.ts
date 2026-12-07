import {
  DP_CATEGORIES,
  type DpCategoryId,
  type DpCategoryMeta,
  type DpProblemSpec,
} from './dpConfig';
import {
  LINEAR_DP_PROBLEMS,
  type LinearProblemId,
} from './linear';
import { GRID_DP_PROBLEMS, type GridProblemId } from './grid';

export type DpRegistryEntry = {
  category: DpCategoryMeta;
  problems: Record<string, DpProblemSpec>;
};

export const DP_REGISTRY: Record<DpCategoryId, DpRegistryEntry> = {
  linear: {
    category: DP_CATEGORIES.find((c) => c.id === 'linear')!,
    problems: LINEAR_DP_PROBLEMS,
  },
  grid: {
    category: DP_CATEGORIES.find((c) => c.id === 'grid')!,
    problems: GRID_DP_PROBLEMS,
  },
  knapsack: {
    category: DP_CATEGORIES.find((c) => c.id === 'knapsack')!,
    problems: {},
  },
  unbounded: {
    category: DP_CATEGORIES.find((c) => c.id === 'unbounded')!,
    problems: {},
  },
  lcs: {
    category: DP_CATEGORIES.find((c) => c.id === 'lcs')!,
    problems: {},
  },
  lis: {
    category: DP_CATEGORIES.find((c) => c.id === 'lis')!,
    problems: {},
  },
  interval: {
    category: DP_CATEGORIES.find((c) => c.id === 'interval')!,
    problems: {},
  },
  state: {
    category: DP_CATEGORIES.find((c) => c.id === 'state')!,
    problems: {},
  },
  digit: {
    category: DP_CATEGORIES.find((c) => c.id === 'digit')!,
    problems: {},
  },
  tree: {
    category: DP_CATEGORIES.find((c) => c.id === 'tree')!,
    problems: {},
  },
  bitmask: {
    category: DP_CATEGORIES.find((c) => c.id === 'bitmask')!,
    problems: {},
  },
};

export type { LinearProblemId, GridProblemId };
