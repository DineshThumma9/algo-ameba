export type DpCategoryId =
  | 'linear'
  | 'grid'
  | 'knapsack'
  | 'unbounded'
  | 'lcs'
  | 'lis'
  | 'interval'
  | 'state'
  | 'digit'
  | 'tree'
  | 'bitmask';

export type DpMode = 'memo' | 'tabulation' | 'space';

export type DpCellStatus =
  | 'default'
  | 'active'
  | 'dependency'
  | 'computed'
  | 'cache-hit'
  | 'base'
  | 'answer'
  | 'discarded';

export type DpArrayCell = {
  id: string;
  index: number;
  label: string;
  value: number | string | null;
  status: DpCellStatus;
};

export type DpGridCell = {
  /** Stable id: `${row}-${col}` (prefixed by the grid role). */
  id: string;
  row: number;
  col: number;
  value: number | string | null;
  status: DpCellStatus;
};

export type DpGridSquare = {
  row: number;
  col: number;
  size: number;
};

export type DpGridState = {
  rows: number;
  cols: number;
  /** Original input matrix cells (0 / 1). */
  input: DpGridCell[];
  /** DP table or memo cache cells. */
  table: DpGridCell[];
  activeRow?: number;
  activeCol?: number;
  /** Ids of table cells the active recurrence reads. */
  dependencyIds?: string[];
  /** Best square found so far, measured in input-matrix coordinates. */
  bestSquare?: DpGridSquare | null;
  /** Cell that currently holds the overall best answer. */
  answerCellId?: string | null;
  tableTitle?: string;
};

export type DpMemoNode = {
  id: string;
  step: number;
  parentId: string | null;
  depth: number;
  value: number | null;
  status: 'active' | 'cache-hit' | 'base' | 'exceeded' | 'resolved';
  /** Human-readable state label, e.g. `(2, 3)` for 2D memo states. */
  label?: string;
};

export type DpSpaceVars = {
  prev2: { index: number; value: number };
  prev1: { index: number; value: number };
  curr: { index: number; value: number | null };
};

export type DpFrame = {
  mode: DpMode;
  stepKey: string;
  phaseLabel: string;
  formula?: string;
  /** Optional per-frame hold time (seconds). Defaults to 1.35 in the page. */
  duration?: number;
  cells?: DpArrayCell[];
  dependencies?: number[];
  activeIndex?: number;
  memoNodes?: DpMemoNode[];
  cache?: Record<string, number>;
  activeCacheKey?: string | number | null;
  spaceVars?: DpSpaceVars;
  grid?: DpGridState;
  result?: number | null;
  resultLabel?: string;
};

/** Shared contract for every problem registered on the DP page. */
export type DpProblemSpec = {
  id: string;
  name: string;
  layout: 'linear' | 'grid';
  implemented: boolean;
  defaultN: number;
  minN: number;
  maxN: number;
  /** Label shown next to the numeric input, e.g. `n` or `size`. */
  inputLabel?: string;
  buildFrames: (n: number, mode: DpMode, seed?: number) => DpFrame[];
};

export type DpCategoryMeta = {
  id: DpCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  implemented: boolean;
  plannedProblems: string[];
};

export const DP_CATEGORIES: DpCategoryMeta[] = [
  {
    id: 'linear',
    label: 'Linear (1D) DP',
    shortLabel: '1D DP',
    description: 'Sequential state transitions depending on fixed prior steps.',
    implemented: true,
    plannedProblems: ['Climbing Stairs', 'House Robber', 'Decode Ways'],
  },
  {
    id: 'grid',
    label: 'Grid DP',
    shortLabel: 'Grid',
    description: '2D matrix path, area, and survival recurrences.',
    implemented: true,
    plannedProblems: [
      'Minimum Falling Path Sum',
      'Maximal Square',
      'Matrix Block Sum',
      'Dungeon Game',
    ],
  },
  {
    id: 'knapsack',
    label: '0/1 Knapsack',
    shortLabel: '0/1 Knapsack',
    description: 'Subset selection with capacity constraints (use each item once).',
    implemented: false,
    plannedProblems: [
      'Ones and Zeroes',
      'Target Sum',
      'Shopping Offers',
      'Profitable Schemes',
    ],
  },
  {
    id: 'unbounded',
    label: 'Unbounded Knapsack',
    shortLabel: 'Unbounded',
    description: 'Item selection with unlimited reuse of choices.',
    implemented: false,
    plannedProblems: ['Coin Change', 'Coin Change II', 'Perfect Squares'],
  },
  {
    id: 'lcs',
    label: 'LCS / String DP',
    shortLabel: 'LCS',
    description: 'Two-string matching, alignment, and edit distance.',
    implemented: false,
    plannedProblems: ['Longest Common Subsequence', 'Edit Distance'],
  },
  {
    id: 'lis',
    label: 'LIS / Subsequence DP',
    shortLabel: 'LIS',
    description: 'Order-preserving subsequence optimization.',
    implemented: false,
    plannedProblems: ['Longest Increasing Subsequence', 'Russian Doll Envelopes'],
  },
  {
    id: 'interval',
    label: 'Interval DP',
    shortLabel: 'Interval',
    description: 'Subproblems defined over contiguous ranges [l..r].',
    implemented: false,
    plannedProblems: ['Burst Balloons', 'Matrix Chain Multiplication'],
  },
  {
    id: 'state',
    label: 'State Machine DP',
    shortLabel: 'State Machine',
    description: 'Transitions between discrete states (e.g., hold/sold/cooldown).',
    implemented: false,
    plannedProblems: ['Best Time to Buy and Sell Stock with Cooldown'],
  },
  {
    id: 'digit',
    label: 'Digit DP',
    shortLabel: 'Digit',
    description: 'Counting numbers up to N satisfying digit constraints.',
    implemented: false,
    plannedProblems: ['Numbers At Most N Given Digit Set'],
  },
  {
    id: 'tree',
    label: 'Tree DP',
    shortLabel: 'Tree',
    description: 'Bottom-up / rerooting DP over tree structures.',
    implemented: false,
    plannedProblems: ['House Robber III', 'Binary Tree Maximum Path Sum'],
  },
  {
    id: 'bitmask',
    label: 'Bitmask DP',
    shortLabel: 'Bitmask',
    description: 'Subset states compressed into integer bitmasks.',
    implemented: false,
    plannedProblems: ['Travelling Salesman', 'Partition to K Equal Sum Subsets'],
  },
];

export const DP_MODE_LABELS: Record<DpMode, string> = {
  memo: 'Memoization',
  tabulation: 'Tabulation',
  space: 'Space Optimized',
};
