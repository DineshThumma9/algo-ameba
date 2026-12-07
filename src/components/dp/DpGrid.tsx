import type { CSSProperties } from 'react';
import type {
  DpCellStatus,
  DpGridCell,
  DpGridState,
  DpMode,
} from './dpConfig';

const ROW_LABEL_WIDTH = 22;
const MATRIX_GAP = 1;

const cellSizeFor = (rows: number, cols: number) => {
  const span = Math.max(rows, cols);
  if (span <= 3) return 96;
  if (span === 4) return 84;
  return 72;
};

/** Calm status fills so the matrix reads as one surface, not a pile of cards. */
const cellTheme = (
  status: DpCellStatus,
  inputZero: boolean
): CSSProperties => {
  switch (status) {
    case 'active':
      return {
        background:
          'color-mix(in srgb, var(--viz-bar-checking-bg) 15%, var(--viz-canvas-bg))',
        color: 'var(--foreground)',
        boxShadow:
          'inset 0 0 0 2px var(--viz-bar-checking-bg), inset 0 0 18px color-mix(in srgb, var(--viz-bar-checking-bg) 18%, transparent)',
      };
    case 'dependency':
      return {
        background:
          'color-mix(in srgb, var(--viz-bar-comparing-bg) 22%, var(--viz-canvas-bg))',
        color: 'var(--foreground)',
        boxShadow:
          'inset 0 0 0 1.5px color-mix(in srgb, var(--viz-bar-comparing-bg) 60%, transparent)',
      };
    case 'computed':
      return {
        background:
          'color-mix(in srgb, var(--viz-bar-sorted-bg) 13%, var(--viz-canvas-bg))',
        color: 'var(--foreground)',
      };
    case 'base':
      return {
        background:
          'color-mix(in srgb, var(--viz-search-discard-bg) 20%, var(--viz-canvas-bg))',
        color: 'var(--foreground)',
      };
    case 'answer':
      return {
        background:
          'color-mix(in srgb, var(--viz-bar-sorted-bg) 30%, var(--viz-canvas-bg))',
        color: 'var(--foreground)',
        boxShadow:
          'inset 0 0 0 2px color-mix(in srgb, var(--viz-bar-sorted-bg) 75%, transparent)',
      };
    case 'cache-hit':
      return {
        background:
          'color-mix(in srgb, var(--viz-bar-splitting-bg) 20%, var(--viz-canvas-bg))',
        color: 'var(--foreground)',
      };
    case 'discarded':
      return {
        background:
          'color-mix(in srgb, var(--viz-search-discard-bg) 9%, var(--viz-canvas-bg))',
        color: 'var(--muted-foreground)',
        opacity: 0.6,
      };
    default:
      return {
        background: inputZero
          ? 'color-mix(in srgb, var(--viz-search-discard-bg) 10%, var(--viz-canvas-bg))'
          : 'var(--viz-canvas-bg)',
        color: inputZero ? 'var(--muted-foreground)' : 'var(--foreground)',
      };
  }
};

const dependencyLabelFor = (
  mode: DpMode,
  active: { row: number; col: number },
  dependency: { row: number; col: number }
) => {
  if (mode === 'memo') {
    if (dependency.row === active.row + 1 && dependency.col === active.col) {
      return 'down';
    }
    if (dependency.row === active.row && dependency.col === active.col + 1) {
      return 'right';
    }
    return 'diag';
  }
  if (dependency.row === active.row - 1 && dependency.col === active.col) {
    return 'up';
  }
  if (dependency.row === active.row && dependency.col === active.col - 1) {
    return 'left';
  }
  return 'diag';
};

type Rule = {
  keys: string[];
  when: string;
  then: string;
};

const rulesFor = (mode: DpMode): Rule[] => {
  if (mode === 'memo') {
    return [
      { keys: ['base-out'], when: 'out of bounds', then: 'return 0' },
      { keys: ['base-zero'], when: 'matrix[r][c] = 0', then: 'return 0' },
      {
        keys: ['call', 'cache-hit', 'store', 'compute', 'answer'],
        when: 'otherwise',
        then: '1 + min(down, right, diag)',
      },
    ];
  }
  return [
    { keys: ['zero'], when: 'matrix[r][c] = 0', then: 'dp = 0' },
    { keys: ['base'], when: 'r = 0 or c = 0', then: 'dp = 1' },
    {
      keys: ['dependency', 'compute', 'answer', 'shift'],
      when: 'otherwise',
      then: 'dp = 1 + min(up, left, diag)',
    },
  ];
};

type ValueChipProps = {
  label: string;
  value: number | string | null;
};

const ValueChip = ({ label, value }: ValueChipProps) => (
  <div
    className="flex min-w-14 flex-col items-center rounded-xl px-2 py-1.5"
    style={{
      background:
        'color-mix(in srgb, var(--viz-bar-comparing-bg) 12%, var(--viz-canvas-bg))',
      boxShadow:
        'inset 0 0 0 1px color-mix(in srgb, var(--viz-bar-comparing-bg) 35%, transparent)',
    }}
  >
    <span className="text-[10px] font-medium text-muted-foreground">
      {label}
    </span>
    <span className="text-base font-semibold tabular-nums text-foreground">
      {value ?? '·'}
    </span>
  </div>
);

type DpGridProps = {
  grid: DpGridState;
  mode: DpMode;
  phaseLabel?: string;
  formula?: string;
  stepKey?: string;
};

/** 2D DP workbench: one matrix, with the recurrence spelled out beside it. */
const DpGrid = ({ grid, mode, phaseLabel, formula, stepKey }: DpGridProps) => {
  const cellSize = cellSizeFor(grid.rows, grid.cols);
  const width = grid.cols * cellSize + (grid.cols - 1) * MATRIX_GAP;
  const height = grid.rows * cellSize + (grid.rows - 1) * MATRIX_GAP;

  const activeCell =
    grid.activeRow !== undefined && grid.activeCol !== undefined
      ? grid.table.find(
          (cell) =>
            cell.row === grid.activeRow && cell.col === grid.activeCol
        ) ?? null
      : null;

  const inputLookup = new Map(
    grid.input.map((cell) => [`${cell.row}-${cell.col}`, cell])
  );
  const dependencies = (grid.dependencyIds ?? [])
    .map((id) => grid.table.find((cell) => cell.id === id))
    .filter((cell): cell is DpGridCell => Boolean(cell));

  const labels = new Map<string, string>();
  if (activeCell) {
    dependencies.forEach((dependency) => {
      labels.set(
        dependency.id,
        dependencyLabelFor(mode, activeCell, dependency)
      );
    });
  }

  const computed = grid.table.filter((cell) => cell.value !== null).length;
  const progress = grid.table.length
    ? Math.round((computed / grid.table.length) * 100)
    : 0;

  const rules = rulesFor(mode);
  const activeRule = rules.find((rule) =>
    stepKey ? rule.keys.includes(stepKey) : false
  );

  const bestSquare = grid.bestSquare ?? null;
  const bestArea = bestSquare ? bestSquare.size * bestSquare.size : 0;

  return (
    <div className="flex w-full max-w-4xl flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center lg:gap-12">
      {/* Matrix — one surface, cells divided by hairlines instead of boxes. */}
      <section className="flex shrink-0 flex-col gap-3">
        <header className="flex items-end justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {grid.tableTitle ?? 'DP matrix'}
            </h3>
            <p className="text-xs text-muted-foreground">
              Corner digit is the input · centre is the{' '}
              {mode === 'memo' ? 'memo' : 'dp'} value
            </p>
          </div>
          {bestSquare && bestSquare.size >= 2 && (
            <span
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
              style={{
                background:
                  'color-mix(in srgb, var(--viz-bar-sorted-bg) 12%, var(--viz-canvas-bg))',
                color: 'var(--viz-bar-sorted-bg)',
                boxShadow:
                  'inset 0 0 0 1px color-mix(in srgb, var(--viz-bar-sorted-bg) 35%, transparent)',
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: 'var(--viz-bar-sorted-bg)' }}
              />
              best {bestSquare.size}×{bestSquare.size} · area {bestArea}
            </span>
          )}
        </header>

        <div className="flex flex-col">
          {/* Column indices */}
          <div className="flex" style={{ paddingBottom: 5 }}>
            <div style={{ width: ROW_LABEL_WIDTH }} />
            {Array.from({ length: grid.cols }, (_, col) => (
              <div
                key={`col-${col}`}
                className={`text-center text-[11px] tabular-nums ${
                  activeCell?.col === col
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground'
                }`}
                style={{
                  width: cellSize,
                  marginRight: col < grid.cols - 1 ? MATRIX_GAP : 0,
                }}
              >
                {col}
              </div>
            ))}
          </div>

          <div className="flex">
            {/* Row indices */}
            <div
              className="flex flex-col"
              style={{ width: ROW_LABEL_WIDTH, paddingRight: 6 }}
            >
              {Array.from({ length: grid.rows }, (_, row) => (
                <div
                  key={`row-${row}`}
                  className={`text-right text-[11px] tabular-nums leading-none ${
                    activeCell?.row === row
                      ? 'font-semibold text-foreground'
                      : 'text-muted-foreground'
                  }`}
                  style={{
                    height: cellSize,
                    lineHeight: `${cellSize}px`,
                    marginBottom: row < grid.rows - 1 ? MATRIX_GAP : 0,
                  }}
                >
                  {row}
                </div>
              ))}
            </div>

            <div className="relative" style={{ width, height }}>
              <div
                role="grid"
                aria-label="DP matrix"
                className="grid h-full w-full overflow-hidden rounded-xl"
                style={{
                  gridTemplateColumns: `repeat(${grid.cols}, ${cellSize}px)`,
                  gridTemplateRows: `repeat(${grid.rows}, ${cellSize}px)`,
                  gap: MATRIX_GAP,
                  background:
                    'color-mix(in srgb, var(--viz-canvas-border) 85%, transparent)',
                }}
              >
                {grid.table.map((cell) => {
                  const inputCell = inputLookup.get(
                    `${cell.row}-${cell.col}`
                  );
                  const inputValue = inputCell?.value ?? 0;
                  const isActive = cell.id === activeCell?.id;
                  const dependencyLabel = labels.get(cell.id);

                  return (
                    <div
                      key={cell.id}
                      role="gridcell"
                      data-dp-cell={isActive ? 'active' : undefined}
                      className="relative flex select-none items-center justify-center transition-[background-color,color,box-shadow] duration-300"
                      style={cellTheme(cell.status, inputValue === 0)}
                      title={`(${cell.row}, ${cell.col}) input ${inputValue} · value ${
                        cell.value ?? 'not computed'
                      }`}
                    >
                      <span
                        className={`absolute left-1.5 top-1 text-[10px] font-medium tabular-nums ${
                          inputValue === 0
                            ? 'text-muted-foreground/70'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {inputValue}
                      </span>

                      <span
                        data-dp-pop={isActive ? 'true' : undefined}
                        className="font-semibold tabular-nums"
                        style={{
                          fontSize: Math.round(cellSize * 0.36),
                          lineHeight: 1,
                        }}
                      >
                        {cell.value ?? (isActive ? '?' : '')}
                      </span>

                      {dependencyLabel && (
                        <span
                          data-dp-animate="true"
                          className="absolute bottom-1 right-1 rounded-full px-1.5 py-px text-[9px] font-semibold lowercase"
                          style={{
                            background: 'var(--viz-bar-comparing-bg)',
                            color: 'var(--viz-bar-comparing-text)',
                          }}
                        >
                          {dependencyLabel}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Best square is one drawn outline, not a ring around every cell. */}
              {bestSquare && bestSquare.size >= 2 && (
                <svg
                  className="pointer-events-none absolute inset-0 overflow-visible"
                  width={width}
                  height={height}
                  viewBox={`0 0 ${width} ${height}`}
                  aria-hidden="true"
                >
                  <rect
                    data-dp-best-ring="true"
                    x={bestSquare.col * (cellSize + MATRIX_GAP) + 1.5}
                    y={bestSquare.row * (cellSize + MATRIX_GAP) + 1.5}
                    width={
                      bestSquare.size * cellSize +
                      (bestSquare.size - 1) * MATRIX_GAP -
                      3
                    }
                    height={
                      bestSquare.size * cellSize +
                      (bestSquare.size - 1) * MATRIX_GAP -
                      3
                    }
                    rx={10}
                    fill="none"
                    stroke="var(--viz-bar-sorted-bg)"
                    strokeWidth={3}
                  />
                </svg>
              )}
            </div>
          </div>
        </div>

        <div
          className="h-1 w-full overflow-hidden rounded-full"
          style={{
            background:
              'color-mix(in srgb, var(--viz-canvas-border) 65%, transparent)',
          }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300"
            style={{
              width: `${progress}%`,
              background: 'var(--viz-bar-sorted-bg)',
            }}
          />
        </div>
      </section>

      {/* Recurrence / step panel */}
      <aside className="flex w-full max-w-md flex-col gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              How this cell is computed
            </h3>
            <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
              {computed} / {grid.table.length} filled
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {phaseLabel ?? 'Step through the scan to see the recurrence.'}
          </p>
        </div>

        <div
          className="flex flex-col gap-1 rounded-2xl p-1.5"
          style={{
            background:
              'color-mix(in srgb, var(--viz-canvas-bg) 80%, var(--viz-ptr-bg))',
          }}
        >
          {rules.map((rule) => {
            const isRuleActive = activeRule === rule;
            return (
              <div
                key={rule.when}
                className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs transition-colors duration-200"
                style={{
                  background: isRuleActive
                    ? 'color-mix(in srgb, var(--brand) 12%, var(--viz-canvas-bg))'
                    : 'transparent',
                  boxShadow: isRuleActive
                    ? 'inset 2px 0 0 var(--brand)'
                    : 'none',
                }}
              >
                <span
                  className={
                    isRuleActive
                      ? 'font-medium text-foreground'
                      : 'text-muted-foreground'
                  }
                >
                  {rule.when}
                </span>
                <span
                  className={`text-right tabular-nums ${
                    isRuleActive
                      ? 'font-semibold text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  {rule.then}
                </span>
              </div>
            );
          })}
        </div>

        {activeCell ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold tabular-nums text-foreground">
                {mode === 'memo' ? 'memo' : 'dp'}[{activeCell.row}][
                {activeCell.col}]
              </span>
              <span className="text-sm text-muted-foreground">
                {dependencies.length > 0 ? '→' : '='}
              </span>
              {dependencies.length > 0 && (
                <>
                  <span className="text-xs text-muted-foreground">
                    1 + min
                  </span>
                  {dependencies.map((dependency) => (
                    <ValueChip
                      key={dependency.id}
                      label={labels.get(dependency.id) ?? 'dep'}
                      value={dependency.value}
                    />
                  ))}
                  <span className="text-sm text-muted-foreground">=</span>
                </>
              )}
              <span
                className="rounded-xl px-2.5 py-1.5 text-base font-bold tabular-nums"
                style={{
                  background:
                    activeCell.value !== null
                      ? 'var(--viz-bar-sorted-bg)'
                      : 'var(--viz-ptr-bg)',
                  color:
                    activeCell.value !== null
                      ? 'var(--viz-bar-sorted-text)'
                      : 'var(--viz-ptr-text)',
                }}
              >
                {activeCell.value ?? '?'}
              </span>
            </div>
            {formula && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {formula}
              </p>
            )}
          </div>
        ) : (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {mode === 'memo'
              ? 'The cache fills in as recursion resolves. A cache hit reuses a stored square instead of recomputing it.'
              : 'The scan fills one cell per step. Each value answers: what is the largest all-1 square ending at this cell?'}
          </p>
        )}

        {bestSquare && (
          <div className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs">
            <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true">
              <rect
                x={2}
                y={2}
                width={14}
                height={14}
                rx={4}
                fill="none"
                stroke="var(--viz-bar-sorted-bg)"
                strokeWidth={2.5}
              />
            </svg>
            <span className="text-muted-foreground">
              Largest square so far:{' '}
              <span className="font-semibold tabular-nums text-foreground">
                {bestSquare.size}×{bestSquare.size}
              </span>{' '}
              · area{' '}
              <span className="font-semibold tabular-nums text-foreground">
                {bestArea}
              </span>
            </span>
          </div>
        )}
      </aside>
    </div>
  );
};

export default DpGrid;
