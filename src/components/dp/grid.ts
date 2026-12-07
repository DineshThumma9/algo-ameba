/*

Grid DP — Maximal Square
https://leetcode.com/problems/maximal-square/

Problem: Given an `m x n` binary matrix filled with 0s and 1s, return the area
of the largest square containing only 1s.

Recurrence (tabulation):
  dp[r][c] = 0                                      if matrix[r][c] == 0
  dp[r][c] = 1 + min(dp[r-1][c], dp[r][c-1], dp[r-1][c-1])   otherwise

`dp[r][c]` stores the side length of the largest square whose bottom-right
corner is (r, c). The answer is max(dp[r][c]) squared.

Space optimization keeps one rolling row plus a diagonal variable:
  up   = dp[c]        (previous row, same column)
  left = dp[c - 1]    (current row, previous column)
  diag = old dp[c-1]  (previous row, previous column)

*/

import type {
  DpCellStatus,
  DpFrame,
  DpGridCell,
  DpGridSquare,
  DpMemoNode,
  DpMode,
  DpProblemSpec,
} from './dpConfig';

export type GridProblemId = 'maximal-square';

type Matrix = number[][];

const cellId = (row: number, col: number) => `${row}-${col}`;
const dpCellId = (row: number, col: number) => `dp-${row}-${col}`;

type CellCoord = { row: number; col: number };

/** Reads through the current cell so TS control-flow narrowing never hides it. */
const answerCellIdFor = (cell: CellCoord | null): string | null =>
  cell ? dpCellId(cell.row, cell.col) : null;

/** Small deterministic PRNG so Generate Random stays reproducible per seed. */
const mulberry32 = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
};

const PRESET_MATRICES: Record<number, Matrix> = {
  3: [
    [1, 1, 0],
    [1, 1, 1],
    [0, 1, 1],
  ],
  4: [
    [1, 1, 0, 1],
    [1, 1, 1, 1],
    [1, 1, 1, 1],
    [0, 1, 1, 1],
  ],
  5: [
    [1, 1, 1, 1, 0],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1],
  ],
};

/** Builds a valid binary matrix for the given size and seed. */
export const createBinaryMatrix = (n: number, seed = 0): Matrix => {
  const size = Math.max(3, Math.min(5, Math.round(n)));
  if (seed === 0 && PRESET_MATRICES[size]) {
    return PRESET_MATRICES[size].map((row) => [...row]);
  }

  const rng = mulberry32((seed || 1) * 0x9e3779b1);
  const matrix: Matrix = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => (rng() < 0.62 ? 1 : 0))
  );

  if (!matrix.some((row) => row.some((value) => value === 1))) {
    matrix[0][0] = 1;
  }
  return matrix;
};

const makeTable = (rows: number, cols: number): (number | null)[][] =>
  Array.from({ length: rows }, () => Array<number | null>(cols).fill(null));

const makeStatuses = (rows: number, cols: number): DpCellStatus[][] =>
  Array.from({ length: rows }, () => Array<DpCellStatus>(cols).fill('default'));

const cloneStatuses = (statuses: DpCellStatus[][]): DpCellStatus[][] =>
  statuses.map((row) => [...row]);

const isInsideSquare = (
  square: DpGridSquare | null | undefined,
  row: number,
  col: number
): boolean =>
  Boolean(
    square &&
      row >= square.row &&
      row < square.row + square.size &&
      col >= square.col &&
      col < square.col + square.size
  );

type MakeFrameArgs = {
  matrix: Matrix;
  table: (number | null)[][];
  statuses: DpCellStatus[][];
  mode: DpMode;
  stepKey: string;
  phaseLabel: string;
  formula?: string;
  duration?: number;
  active?: { row: number; col: number } | null;
  dependencyIds?: string[];
  bestSquare?: DpGridSquare | null;
  answerCellId?: string | null;
  tableTitle?: string;
  result?: number | null;
  resultLabel?: string;
  memoNodes?: DpMemoNode[];
  cache?: Record<string, number>;
  activeCacheKey?: string | number | null;
};

/** Builds a fully self-contained grid frame (no shared object references). */
const makeGridFrame = ({
  matrix,
  table,
  statuses,
  mode,
  stepKey,
  phaseLabel,
  formula,
  duration,
  active,
  dependencyIds = [],
  bestSquare = null,
  answerCellId = null,
  tableTitle,
  result = null,
  resultLabel,
  memoNodes,
  cache,
  activeCacheKey,
}: MakeFrameArgs): DpFrame => {
  const rows = matrix.length;
  const cols = matrix[0].length;

  const input: DpGridCell[] = matrix.flatMap((rowValues, row) =>
    rowValues.map((value, col) => {
      const isActive = active?.row === row && active?.col === col;
      const inBest = isInsideSquare(bestSquare, row, col);
      const status: DpCellStatus = isActive
        ? 'active'
        : inBest
        ? 'answer'
        : value === 0
        ? 'discarded'
        : 'default';
      return {
        id: `in-${cellId(row, col)}`,
        row,
        col,
        value,
        status,
      };
    })
  );

  const tableCells: DpGridCell[] = table.flatMap((rowValues, row) =>
    rowValues.map((value, col) => ({
      id: dpCellId(row, col),
      row,
      col,
      value,
      status: statuses[row][col],
    }))
  );

  return {
    mode,
    stepKey,
    phaseLabel,
    formula,
    duration,
    memoNodes,
    cache,
    activeCacheKey,
    result,
    resultLabel,
    grid: {
      rows,
      cols,
      input,
      table: tableCells,
      activeRow: active?.row,
      activeCol: active?.col,
      dependencyIds,
      bestSquare,
      answerCellId,
      tableTitle,
    },
  };
};

const bestArea = (square: DpGridSquare | null): number =>
  square ? square.size * square.size : 0;

/* ───────────────────────────── Tabulation ─────────────────────────────── */

export const buildMaximalSquareTabFrames = (
  n: number,
  seed = 0
): DpFrame[] => {
  const matrix = createBinaryMatrix(n, seed);
  const rows = matrix.length;
  const cols = matrix[0].length;
  const table = makeTable(rows, cols);
  const statuses = makeStatuses(rows, cols);
  const frames: DpFrame[] = [];

  let bestSquare: DpGridSquare | null = null;
  let bestCell: { row: number; col: number } | null = null;

  const updateBest = (row: number, col: number, size: number) => {
    if (size > (bestSquare?.size ?? 0)) {
      bestSquare = {
        row: row - size + 1,
        col: col - size + 1,
        size,
      };
      bestCell = { row, col };
      return true;
    }
    return false;
  };

  const push = (args: MakeFrameArgs) => {
    frames.push({ ...makeGridFrame(args), duration: args.duration ?? 1.1 });
  };

  push({
    matrix,
    table,
    statuses,
    mode: 'tabulation',
    stepKey: 'init',
    phaseLabel: `Scan the ${rows}×${cols} matrix cell by cell. dp[r][c] stores the largest all-1 square with bottom-right corner at (r, c).`,
    formula: 'dp[r][c] = 0 until computed',
    tableTitle: 'DP table — largest square ending at (r, c)',
  });

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const value = matrix[row][col];
      const frameStatuses = cloneStatuses(statuses);

      if (value === 0) {
        table[row][col] = 0;
        frameStatuses[row][col] = 'base';
        statuses[row][col] = 'computed';
        push({
          matrix,
          table,
          statuses: frameStatuses,
          mode: 'tabulation',
          stepKey: 'zero',
          phaseLabel: `(${row}, ${col}) is 0 — no square can end here, so dp[${row}][${col}] = 0.`,
          formula: `matrix[${row}][${col}] = 0 → dp[${row}][${col}] = 0`,
          active: { row, col },
          bestSquare,
          answerCellId: answerCellIdFor(bestCell),
          tableTitle: 'DP table — largest square ending at (r, c)',
        });
        continue;
      }

      if (row === 0 || col === 0) {
        table[row][col] = 1;
        statuses[row][col] = 'computed';
        frameStatuses[row][col] = 'active';
        updateBest(row, col, 1);
        push({
          matrix,
          table,
          statuses: frameStatuses,
          mode: 'tabulation',
          stepKey: 'base',
          phaseLabel: `(${row}, ${col}) is on the top or left border — the largest square ending here is just 1.`,
          formula: `dp[${row}][${col}] = 1`,
          active: { row, col },
          bestSquare,
          answerCellId: answerCellIdFor(bestCell),
          tableTitle: 'DP table — largest square ending at (r, c)',
        });
        continue;
      }

      const up = table[row - 1][col] ?? 0;
      const left = table[row][col - 1] ?? 0;
      const diagonal = table[row - 1][col - 1] ?? 0;
      const dependencyIds = [
        dpCellId(row - 1, col),
        dpCellId(row, col - 1),
        dpCellId(row - 1, col - 1),
      ];

      const dependencyStatuses = cloneStatuses(statuses);
      dependencyStatuses[row][col] = 'active';
      dependencyIds.forEach((id) => {
        const [, depRow, depCol] = id.split('-').map(Number);
        dependencyStatuses[depRow][depCol] = 'dependency';
      });

      push({
        matrix,
        table,
        statuses: dependencyStatuses,
        mode: 'tabulation',
        stepKey: 'dependency',
        phaseLabel: `(${row}, ${col}) is 1 — read the square sizes above (${up}), left (${left}), and diagonally (${diagonal}).`,
        formula: `dp[${row}][${col}] = 1 + min(${up}, ${left}, ${diagonal}) = ?`,
        active: { row, col },
        dependencyIds,
        bestSquare,
        answerCellId: answerCellIdFor(bestCell),
        tableTitle: 'DP table — largest square ending at (r, c)',
      });

      const size = 1 + Math.min(up, left, diagonal);
      table[row][col] = size;
      statuses[row][col] = 'computed';
      const improved = updateBest(row, col, size);
      const computedStatuses = cloneStatuses(statuses);
      computedStatuses[row][col] = 'active';
      dependencyIds.forEach((id) => {
        const [, depRow, depCol] = id.split('-').map(Number);
        computedStatuses[depRow][depCol] = 'dependency';
      });

      push({
        matrix,
        table,
        statuses: computedStatuses,
        mode: 'tabulation',
        stepKey: improved ? 'answer' : 'compute',
        phaseLabel: improved
          ? `dp[${row}][${col}] = 1 + min(${up}, ${left}, ${diagonal}) = ${size}. New best square: side ${size}, area ${size * size}.`
          : `dp[${row}][${col}] = 1 + min(${up}, ${left}, ${diagonal}) = ${size}.`,
        formula: `dp[${row}][${col}] = 1 + min(${up}, ${left}, ${diagonal}) = ${size}`,
        active: { row, col },
        dependencyIds,
        bestSquare,
        answerCellId: answerCellIdFor(bestCell),
        tableTitle: 'DP table — largest square ending at (r, c)',
        result: row === rows - 1 && col === cols - 1 ? bestArea(bestSquare) : null,
        resultLabel: 'max square area',
      });
    }
  }

  const finalStatuses = cloneStatuses(statuses);
  const finalBestCell = bestCell as CellCoord | null;
  if (finalBestCell) {
    finalStatuses[finalBestCell.row][finalBestCell.col] = 'answer';
  }

  push({
    matrix,
    table,
    statuses: finalStatuses,
    mode: 'tabulation',
    stepKey: 'done',
    phaseLabel: bestSquare
      ? `Done! The largest square has side ${(bestSquare as DpGridSquare).size}, so the answer is ${bestArea(bestSquare)}.`
      : 'Done! The matrix contains no 1s, so the answer is 0.',
    formula: `return max_side² = ${bestArea(bestSquare)}`,
    bestSquare,
    answerCellId: answerCellIdFor(bestCell),
    tableTitle: 'DP table — largest square ending at (r, c)',
    result: bestArea(bestSquare),
    resultLabel: 'max square area',
  });

  return frames;
};

/* ─────────────────────────── Space optimized ──────────────────────────── */

export const buildMaximalSquareSpaceFrames = (
  n: number,
  seed = 0
): DpFrame[] => {
  const matrix = createBinaryMatrix(n, seed);
  const rows = matrix.length;
  const cols = matrix[0].length;
  const table = makeTable(rows, cols);
  const statuses = makeStatuses(rows, cols);
  const frames: DpFrame[] = [];

  let bestSquare: DpGridSquare | null = null;
  let bestCell: { row: number; col: number } | null = null;

  const updateBest = (row: number, col: number, size: number) => {
    if (size > (bestSquare?.size ?? 0)) {
      bestSquare = {
        row: row - size + 1,
        col: col - size + 1,
        size,
      };
      bestCell = { row, col };
      return true;
    }
    return false;
  };

  const push = (args: MakeFrameArgs) => {
    frames.push({ ...makeGridFrame(args), duration: args.duration ?? 1.1 });
  };

  push({
    matrix,
    table,
    statuses,
    mode: 'space',
    stepKey: 'init',
    phaseLabel: `Keep only one rolling dp row. Old rows are no longer stored — they are crossed out as the scan moves down.`,
    formula: 'dp = [0] * cols, diag = 0',
    tableTitle: 'Rolling DP row — stale rows are discarded',
  });

  const dpRow = Array<number>(cols).fill(0);

  for (let row = 0; row < rows; row++) {
    if (row > 0) {
      for (let oldRow = 0; oldRow < row - 1; oldRow++) {
        statuses[oldRow] = statuses[oldRow].map(() => 'discarded');
      }
      push({
        matrix,
        table,
        statuses: cloneStatuses(statuses),
        mode: 'space',
        stepKey: 'init',
        phaseLabel: `Start row ${row}. The previous row is still available as up / diagonal; older rows have been dropped.`,
        formula: `rolling row for row ${row}`,
        tableTitle: 'Rolling DP row — stale rows are discarded',
      });
    }

    let diagonal = 0;

    for (let col = 0; col < cols; col++) {
      const up = dpRow[col];
      const left = col > 0 ? dpRow[col - 1] : 0;
      const diagonalValue = diagonal;
      const frameStatuses = cloneStatuses(statuses);

      if (matrix[row][col] === 0) {
        dpRow[col] = 0;
        table[row][col] = 0;
        frameStatuses[row][col] = 'base';
        statuses[row][col] = 'computed';
        diagonal = up;
        push({
          matrix,
          table,
          statuses: frameStatuses,
          mode: 'space',
          stepKey: 'zero',
          phaseLabel: `(${row}, ${col}) is 0 — overwrite the rolling slot with 0.`,
          formula: `dp[${col}] = 0`,
          active: { row, col },
          bestSquare,
          answerCellId: answerCellIdFor(bestCell),
          tableTitle: 'Rolling DP row — stale rows are discarded',
        });
        continue;
      }

      if (row === 0 || col === 0) {
        const size = 1;
        dpRow[col] = size;
        table[row][col] = size;
        frameStatuses[row][col] = 'active';
        statuses[row][col] = 'computed';
        diagonal = up;
        updateBest(row, col, size);
        push({
          matrix,
          table,
          statuses: frameStatuses,
          mode: 'space',
          stepKey: 'base',
          phaseLabel: `(${row}, ${col}) is on the border — the rolling slot becomes 1.`,
          formula: `dp[${col}] = 1`,
          active: { row, col },
          bestSquare,
          answerCellId: answerCellIdFor(bestCell),
          tableTitle: 'Rolling DP row — stale rows are discarded',
        });
        continue;
      }

      const dependencyIds = [
        dpCellId(row - 1, col),
        dpCellId(row, col - 1),
        dpCellId(row - 1, col - 1),
      ];
      const dependencyStatuses = cloneStatuses(statuses);
      dependencyStatuses[row][col] = 'active';
      dependencyStatuses[row - 1][col] = 'dependency';
      dependencyStatuses[row][col - 1] = 'dependency';
      dependencyStatuses[row - 1][col - 1] = 'dependency';

      push({
        matrix,
        table,
        statuses: dependencyStatuses,
        mode: 'space',
        stepKey: 'dependency',
        phaseLabel: `Read the three live slots: up=${up}, left=${left}, diagonal=${diagonalValue}.`,
        formula: `dp[${col}] = 1 + min(${up}, ${left}, ${diagonalValue}) = ?`,
        active: { row, col },
        dependencyIds,
        bestSquare,
        answerCellId: answerCellIdFor(bestCell),
        tableTitle: 'Rolling DP row — stale rows are discarded',
      });

      const size = 1 + Math.min(up, left, diagonalValue);
      dpRow[col] = size;
      table[row][col] = size;
      statuses[row][col] = 'computed';
      const computedStatuses = cloneStatuses(statuses);
      computedStatuses[row][col] = 'active';
      dependencyIds.forEach((id) => {
        const [, depRow, depCol] = id.split('-').map(Number);
        computedStatuses[depRow][depCol] = 'dependency';
      });
      const improved = updateBest(row, col, size);
      diagonal = up;

      push({
        matrix,
        table,
        statuses: computedStatuses,
        mode: 'space',
        stepKey: improved ? 'answer' : 'compute',
        phaseLabel: improved
          ? `dp[${col}] = ${size}. New best square: side ${size}, area ${size * size}.`
          : `dp[${col}] = 1 + min(${up}, ${left}, ${diagonalValue}) = ${size}.`,
        formula: `dp[${col}] = 1 + min(${up}, ${left}, ${diagonalValue}) = ${size}`,
        active: { row, col },
        dependencyIds,
        bestSquare,
        answerCellId: answerCellIdFor(bestCell),
        tableTitle: 'Rolling DP row — stale rows are discarded',
      });
    }
  }

  const finalStatuses = cloneStatuses(statuses);
  const finalBestCell = bestCell as CellCoord | null;
  if (finalBestCell) {
    finalStatuses[finalBestCell.row][finalBestCell.col] = 'answer';
  }

  push({
    matrix,
    table,
    statuses: finalStatuses,
    mode: 'space',
    stepKey: 'done',
    phaseLabel: bestSquare
      ? `Done! O(cols) space. Largest side ${(bestSquare as DpGridSquare).size} → area ${bestArea(bestSquare)}.`
      : 'Done! The matrix contains no 1s, so the answer is 0.',
    formula: `return max_side² = ${bestArea(bestSquare)}`,
    bestSquare,
    answerCellId: answerCellIdFor(bestCell),
    tableTitle: 'Rolling DP row — stale rows are discarded',
    result: bestArea(bestSquare),
    resultLabel: 'max square area',
  });

  return frames;
};

/* ───────────────────────────── Memoization ────────────────────────────── */

export const buildMaximalSquareMemoFrames = (
  n: number,
  seed = 0
): DpFrame[] => {
  const matrix = createBinaryMatrix(n, seed);
  const rows = matrix.length;
  const cols = matrix[0].length;
  const table = makeTable(rows, cols);
  const statuses = makeStatuses(rows, cols);
  const frames: DpFrame[] = [];

  const cache = new Map<string, number>();
  const nodes: DpMemoNode[] = [];
  let nodeSeq = 0;
  let bestSquare: DpGridSquare | null = null;

  const cloneNodes = (): DpMemoNode[] => nodes.map((node) => ({ ...node }));
  const cacheSnapshot = (): Record<string, number> =>
    Object.fromEntries(cache.entries());

  const updateBest = (row: number, col: number, size: number) => {
    if (size > (bestSquare?.size ?? 0)) {
      bestSquare = { row, col, size };
    }
  };

  const push = (args: MakeFrameArgs) => {
    frames.push({ ...makeGridFrame(args), duration: args.duration ?? 0.85 });
  };

  push({
    matrix,
    table,
    statuses,
    mode: 'memo',
    stepKey: 'init',
    phaseLabel: `Top-down: memo(r, c) returns the largest square starting at (r, c). Explore right, down, and diagonally.`,
    formula: 'memo(r, c) = 1 + min(memo(r+1,c), memo(r,c+1), memo(r+1,c+1))',
    tableTitle: 'Memo cache — largest square starting at (r, c)',
    memoNodes: [],
    cache: {},
  });

  const dfs = (
    row: number,
    col: number,
    parentId: string | null,
    depth: number
  ): number => {
    const key = `${row},${col}`;
    const id = `m-${++nodeSeq}`;
    const node: DpMemoNode = {
      id,
      step: row * cols + col,
      parentId,
      depth,
      value: null,
      status: 'active',
      label: `(${row}, ${col})`,
    };
    nodes.push(node);

    const callStatuses = cloneStatuses(statuses);
    if (row < rows && col < cols) callStatuses[row][col] = 'active';

    push({
      matrix,
      table,
      statuses: callStatuses,
      mode: 'memo',
      stepKey: 'call',
      phaseLabel: `Call memo(${row}, ${col}).`,
      formula: `memo(${row}, ${col})`,
      active: row < rows && col < cols ? { row, col } : null,
      bestSquare,
      tableTitle: 'Memo cache — largest square starting at (r, c)',
      memoNodes: cloneNodes(),
      cache: cacheSnapshot(),
      duration: 0.65,
    });

    if (cache.has(key)) {
      const cached = cache.get(key) ?? 0;
      node.value = cached;
      node.status = 'cache-hit';
      const hitStatuses = cloneStatuses(statuses);
      if (row < rows && col < cols) hitStatuses[row][col] = 'cache-hit';
      push({
        matrix,
        table,
        statuses: hitStatuses,
        mode: 'memo',
        stepKey: 'cache-hit',
        phaseLabel: `Cache hit! memo(${row}, ${col}) = ${cached} — no need to recurse again.`,
        formula: `memo[${row},${col}] → ${cached}`,
        active: row < rows && col < cols ? { row, col } : null,
        bestSquare,
        tableTitle: 'Memo cache — largest square starting at (r, c)',
        memoNodes: cloneNodes(),
        cache: cacheSnapshot(),
        activeCacheKey: key,
      });
      return cached;
    }

    if (row >= rows || col >= cols) {
      node.value = 0;
      node.status = 'base';
      push({
        matrix,
        table,
        statuses: cloneStatuses(statuses),
        mode: 'memo',
        stepKey: 'base-out',
        phaseLabel: `(${row}, ${col}) is outside the matrix — return 0.`,
        formula: 'out of bounds → 0',
        bestSquare,
        tableTitle: 'Memo cache — largest square starting at (r, c)',
        memoNodes: cloneNodes(),
        cache: cacheSnapshot(),
        duration: 0.65,
      });
      return 0;
    }

    if (matrix[row][col] === 0) {
      cache.set(key, 0);
      table[row][col] = 0;
      statuses[row][col] = 'computed';
      node.value = 0;
      node.status = 'base';
      const zeroStatuses = cloneStatuses(statuses);
      zeroStatuses[row][col] = 'base';
      push({
        matrix,
        table,
        statuses: zeroStatuses,
        mode: 'memo',
        stepKey: 'base-zero',
        phaseLabel: `(${row}, ${col}) is 0 — no square can start here, cache memo(${row}, ${col}) = 0.`,
        formula: `matrix[${row}][${col}] = 0 → 0`,
        active: { row, col },
        bestSquare,
        tableTitle: 'Memo cache — largest square starting at (r, c)',
        memoNodes: cloneNodes(),
        cache: cacheSnapshot(),
        activeCacheKey: key,
      });
      return 0;
    }

    const down = dfs(row + 1, col, id, depth + 1);
    const right = dfs(row, col + 1, id, depth + 1);
    const diagonal = dfs(row + 1, col + 1, id, depth + 1);
    const size = 1 + Math.min(down, right, diagonal);

    cache.set(key, size);
    table[row][col] = size;
    statuses[row][col] = 'computed';
    node.value = size;
    node.status = 'resolved';
    updateBest(row, col, size);

    const storeStatuses = cloneStatuses(statuses);
    storeStatuses[row][col] = 'active';
    const dependencyIds = [
      dpCellId(row + 1, col),
      dpCellId(row, col + 1),
      dpCellId(row + 1, col + 1),
    ].filter((_, index) => {
      const coords = [
        [row + 1, col],
        [row, col + 1],
        [row + 1, col + 1],
      ][index];
      return coords[0] < rows && coords[1] < cols;
    });
    dependencyIds.forEach((depId) => {
      const [, depRow, depCol] = depId.split('-').map(Number);
      storeStatuses[depRow][depCol] = 'dependency';
    });

    push({
      matrix,
      table,
      statuses: storeStatuses,
      mode: 'memo',
      stepKey: 'store',
      phaseLabel: `memo(${row}, ${col}) = 1 + min(${down}, ${right}, ${diagonal}) = ${size}. Cache it.`,
      formula: `memo[${row},${col}] = 1 + min(${down}, ${right}, ${diagonal}) = ${size}`,
      active: { row, col },
      dependencyIds,
      bestSquare,
      tableTitle: 'Memo cache — largest square starting at (r, c)',
      memoNodes: cloneNodes(),
      cache: cacheSnapshot(),
      activeCacheKey: key,
      duration: 0.95,
    });

    return size;
  };

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (!cache.has(`${row},${col}`)) {
        dfs(row, col, null, 0);
      }
    }
  }

  push({
    matrix,
    table,
    statuses: cloneStatuses(statuses),
    mode: 'memo',
    stepKey: 'done',
    phaseLabel: bestSquare
      ? `Done! Every memo state is cached. Largest square area = ${bestArea(bestSquare)}.`
      : 'Done! The matrix contains no 1s, so the answer is 0.',
    formula: `return max_side² = ${bestArea(bestSquare)}`,
    bestSquare,
    tableTitle: 'Memo cache — largest square starting at (r, c)',
    memoNodes: cloneNodes(),
    cache: cacheSnapshot(),
    result: bestArea(bestSquare),
    resultLabel: 'max square area',
  });

  return frames;
};

export const buildMaximalSquareFrames = (
  n: number,
  mode: DpMode,
  seed = 0
): DpFrame[] => {
  switch (mode) {
    case 'memo':
      return buildMaximalSquareMemoFrames(n, seed);
    case 'tabulation':
      return buildMaximalSquareTabFrames(n, seed);
    case 'space':
      return buildMaximalSquareSpaceFrames(n, seed);
  }
};

export const GRID_DP_PROBLEMS: Record<GridProblemId, DpProblemSpec> = {
  'maximal-square': {
    id: 'maximal-square',
    name: 'Maximal Square',
    layout: 'grid',
    implemented: true,
    defaultN: 4,
    minN: 3,
    maxN: 5,
    inputLabel: 'size',
    buildFrames: buildMaximalSquareFrames,
  },
};
