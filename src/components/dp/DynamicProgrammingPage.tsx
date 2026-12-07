import { useEffect, useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from '@/gsapSetup';
import AlgoBookShell from '@/components/AlgoBookShell';
import ColorLegend, {
  DP_GRID_LEGEND,
  DP_GRID_MEMO_LEGEND,
  DP_GRID_SPACE_LEGEND,
  DP_MEMO_LEGEND,
  DP_SPACE_LEGEND,
  DP_TAB_LEGEND,
} from '@/components/ColorLegend';
import ControllerFooter from '@/components/ControllerFooter';
import LibraryBackButton from '@/components/LibraryBackButton';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DP_CLIMB_STAIRS_INFO,
  DP_MAXIMAL_SQUARE_INFO,
  type AlgoInfo,
} from '@/constants/algoInfo';
import { DP_REGISTRY } from './dpAlgorithms';
import {
  DP_CATEGORIES,
  DP_MODE_LABELS,
  type DpCategoryId,
  type DpCellStatus,
  type DpFrame,
  type DpMemoNode,
  type DpMode,
} from './dpConfig';
import { getCellVizStyle, getMemoNodeVizStyle } from './dpStyles';
import DpGrid from './DpGrid';
import { toast } from 'sonner';

const DynamicProgrammingPage = () => {
  const [categoryId, setCategoryId] = useState<DpCategoryId>('linear');
  const [problemId, setProblemId] = useState<string>('climb-stairs');
  const [mode, setMode] = useState<DpMode>('tabulation');
  const [nValue, setNValue] = useState<number>(5);
  const [nInput, setNInput] = useState<string>('5');
  // Changes only on "Generate random" so grid builders stay deterministic.
  const [seed, setSeed] = useState(0);

  const [frames, setFrames] = useState<DpFrame[]>([]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(0.75);

  const stageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const labelsRef = useRef<string[]>([]);

  const categoryEntry = DP_REGISTRY[categoryId];
  const problemList = Object.values(categoryEntry.problems);
  const activeProblem = categoryEntry.problems[problemId] ?? problemList[0];
  const isImplemented =
    categoryEntry.category.implemented && Boolean(activeProblem?.implemented);

  const currentFrame = frames[frameIndex] ?? null;

  const activeAlgoInfo: AlgoInfo | null = useMemo(() => {
    if (!isImplemented) return null;
    switch (problemId) {
      case 'climb-stairs':
        return DP_CLIMB_STAIRS_INFO[mode];
      case 'maximal-square':
        return DP_MAXIMAL_SQUARE_INFO[mode];
      default:
        return null;
    }
  }, [isImplemented, problemId, mode]);

  const activeLegend = useMemo(() => {
    if (!isImplemented) return [];
    if (activeProblem?.layout === 'grid') {
      switch (mode) {
        case 'memo':
          return DP_GRID_MEMO_LEGEND;
        case 'tabulation':
          return DP_GRID_LEGEND;
        case 'space':
          return DP_GRID_SPACE_LEGEND;
      }
    }
    switch (mode) {
      case 'memo':
        return DP_MEMO_LEGEND;
      case 'tabulation':
        return DP_TAB_LEGEND;
      case 'space':
        return DP_SPACE_LEGEND;
    }
  }, [isImplemented, mode, activeProblem?.layout]);

  const rebuildFrames = (targetN: number, targetMode: DpMode) => {
    if (!activeProblem || !activeProblem.implemented) {
      setFrames([]);
      setFrameIndex(0);
      return;
    }
    setFrames(activeProblem.buildFrames(targetN, targetMode, seed));
    setFrameIndex(0);
  };

  useEffect(() => {
    timelineRef.current?.kill();
    setIsPlaying(false);
    if (isImplemented) {
      rebuildFrames(nValue, mode);
    } else {
      setFrames([]);
      setFrameIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId, problemId, mode, nValue, seed, isImplemented]);

  useGSAP(
    () => {
      timelineRef.current?.kill();
      labelsRef.current = [];

      if (frames.length === 0) return;

      const tl = gsap.timeline({
        paused: true,
        onComplete: () => setIsPlaying(false),
      });

      const defaultStepDuration = 1.35;
      let cursor = 0;
      frames.forEach((frame, idx) => {
        const label = `step-${idx}`;
        labelsRef.current.push(label);
        tl.addLabel(label, cursor);
        tl.call(() => setFrameIndex(idx), [], cursor);
        const duration = frame.duration ?? defaultStepDuration;
        tl.to({}, { duration }, cursor);
        cursor += duration;
      });

      tl.timeScale(speed);
      timelineRef.current = tl;
    },
    { dependencies: [frames], scope: stageRef }
  );

  useEffect(() => {
    timelineRef.current?.timeScale(speed);
  }, [speed]);

  useGSAP(
    () => {
      if (!stageRef.current || !currentFrame) return;
      const targets = stageRef.current.querySelectorAll('[data-dp-animate="true"]');
      if (targets.length > 0) {
        gsap.fromTo(
          targets,
          { y: 5, scale: 0.96 },
          {
            y: 0,
            scale: 1,
            duration: 0.3,
            stagger: 0.02,
            ease: 'back.out(1.6)',
          }
        );
      }

      const activeCells = stageRef.current.querySelectorAll(
        '[data-dp-active-cell="true"]'
      );
      if (activeCells.length > 0) {
        gsap.fromTo(
          activeCells,
          { scale: 0.82 },
          { scale: 1, duration: 0.55, ease: 'back.out(2.4)' }
        );
      }

      const bestRings = stageRef.current.querySelectorAll<SVGGeometryElement>(
        '[data-dp-best-ring="true"]'
      );
      bestRings.forEach((ring) => {
        const length = ring.getTotalLength();
        gsap.fromTo(
          ring,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 0.65, ease: 'power2.out' }
        );
      });

      const pops = stageRef.current.querySelectorAll('[data-dp-pop="true"]');
      if (pops.length > 0) {
        gsap.fromTo(
          pops,
          { scale: 0.5, autoAlpha: 0.3 },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.45,
            ease: 'back.out(2.4)',
          }
        );
      }
    },
    { dependencies: [frameIndex, mode], scope: stageRef }
  );

  const handlePlay = () => {
    const tl = timelineRef.current;
    if (!tl || frames.length === 0) return;
    if (frameIndex >= frames.length - 1) {
      tl.seek(0);
    }
    tl.play();
    setIsPlaying(true);
  };

  const handlePause = () => {
    timelineRef.current?.pause();
    setIsPlaying(false);
  };

  const handleNext = () => {
    const tl = timelineRef.current;
    if (!tl || labelsRef.current.length === 0) return;
    tl.pause();
    setIsPlaying(false);
    const nextIdx = Math.min(frameIndex + 1, labelsRef.current.length - 1);
    tl.seek(labelsRef.current[nextIdx]);
    setFrameIndex(nextIdx);
  };

  const handlePrev = () => {
    const tl = timelineRef.current;
    if (!tl || labelsRef.current.length === 0) return;
    tl.pause();
    setIsPlaying(false);
    const prevIdx = Math.max(frameIndex - 1, 0);
    tl.seek(labelsRef.current[prevIdx]);
    setFrameIndex(prevIdx);
  };

  const handleCategoryChange = (nextId: string) => {
    const typed = nextId as DpCategoryId;
    const firstProblem = Object.values(DP_REGISTRY[typed].problems)[0];
    setCategoryId(typed);
    setProblemId(firstProblem?.id ?? '');
    setSeed(0);
    if (firstProblem) {
      const nextN = Math.min(
        firstProblem.maxN,
        Math.max(firstProblem.minN, firstProblem.defaultN)
      );
      setNValue(nextN);
      setNInput(String(nextN));
    }
  };

  const handleProblemChange = (nextProblemId: string) => {
    const problem = categoryEntry.problems[nextProblemId];
    setProblemId(nextProblemId);
    setSeed(0);
    if (problem) {
      const nextN = Math.min(
        problem.maxN,
        Math.max(problem.minN, problem.defaultN)
      );
      setNValue(nextN);
      setNInput(String(nextN));
    }
  };

  const handleApplyN = () => {
    const parsed = Number.parseInt(nInput.trim(), 10);
    const min = activeProblem?.minN ?? 1;
    const max = activeProblem?.maxN ?? 8;
    const label = activeProblem?.inputLabel ?? 'n';
    if (Number.isNaN(parsed) || parsed < min || parsed > max) {
      toast.error(
        `Enter ${label} between ${min} and ${max} for clear visualization.`
      );
      return;
    }
    setNValue(parsed);
  };

  const handleRandom = () => {
    const min = activeProblem?.minN ?? 1;
    const max = activeProblem?.maxN ?? 8;
    const nextN = Math.floor(Math.random() * (max - min + 1)) + min;
    setNValue(nextN);
    setNInput(String(nextN));
    // Grid problems read this seed to produce a fresh deterministic matrix.
    setSeed(Math.floor(Math.random() * 1_000_000_000) + 1);
  };

  const memoDepthGroups = useMemo(() => {
    if (!currentFrame?.memoNodes) return [];
    const grouped = new Map<number, DpMemoNode[]>();
    currentFrame.memoNodes.forEach((node) => {
      const list = grouped.get(node.depth) ?? [];
      list.push(node);
      grouped.set(node.depth, list);
    });
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [currentFrame?.memoNodes]);

  return (
    <AlgoBookShell
      algoInfo={activeAlgoInfo}
      currentStep={currentFrame?.stepKey ?? null}
      helper={
        isImplemented && activeProblem?.layout !== 'grid'
          ? {
              text: currentFrame?.phaseLabel ?? ' ',
              defaultVisible: true,
            }
          : undefined
      }
    >
      <div className="shell flex flex-col h-full w-full min-h-0 bg-background">
        {/* Top Toolbar — matches SharedLayout */}
        <div className="algo-toolbar max-sm:pt-12">
          <div className="flex items-center gap-2 min-w-0">
            <LibraryBackButton />
            <span className="hidden text-[11px] text-muted-foreground xl:inline">
              Library
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {/* DP Pattern Selector */}
            <Select value={categoryId} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-44 select-trigger h-9 font-sans text-xs">
                <SelectValue placeholder="DP Pattern" />
              </SelectTrigger>
              <SelectContent className="select-content">
                <SelectGroup>
                  <SelectLabel>DP Patterns</SelectLabel>
                  {DP_CATEGORIES.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.label}
                      {!cat.implemented ? ' (Soon)' : ''}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            {/* Problem Selector */}
            {problemList.length > 0 && (
              <Select value={problemId} onValueChange={handleProblemChange}>
                <SelectTrigger className="w-44 select-trigger h-9 font-sans text-xs">
                  <SelectValue placeholder="Problem" />
                </SelectTrigger>
                <SelectContent className="select-content">
                  <SelectGroup>
                    <SelectLabel>Problems</SelectLabel>
                    {problemList.map((prob) => (
                      <SelectItem key={prob.id} value={prob.id}>
                        {prob.name}
                        {!prob.implemented ? ' (Soon)' : ''}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}

            {/* Mode Toggle: Memo / Tabulation / Space */}
            {isImplemented && (
              <div className="inline-flex items-center rounded-md border border-border bg-muted/40 p-0.5">
                {(['memo', 'tabulation', 'space'] as DpMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-2.5 py-1 text-xs rounded-sm transition-colors ${
                      mode === m
                        ? 'bg-background text-foreground shadow-sm font-medium'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {DP_MODE_LABELS[m]}
                  </button>
                ))}
              </div>
            )}

            {/* Input size / n + Random */}
            {isImplemented && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {activeProblem?.inputLabel ?? 'n'} =
                </span>
                <Input
                  value={nInput}
                  onChange={(e) => setNInput(e.target.value)}
                  onKeyUp={(e) => {
                    if (e.code === 'Enter') handleApplyN();
                  }}
                  className="input w-16 text-center font-sans"
                  aria-label={`Input ${activeProblem?.inputLabel ?? 'n'}`}
                />
                <button type="button" onClick={handleApplyN} className="btn-primary">
                  Set
                </button>
                <button type="button" onClick={handleRandom} className="btn-neutral">
                  Generate random
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Main Visualization Stage */}
        <div
          ref={stageRef}
          className="flex-1 overflow-y-auto flex flex-col items-center justify-center p-6 gap-5"
        >
          {!isImplemented ? (
            <div className="rounded-xl border border-dashed border-border p-8 max-w-lg text-center space-y-3">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Scaffolded Pattern
              </div>
              <h2 className="text-lg font-medium text-foreground">
                {categoryEntry.category.label}
                {activeProblem && !activeProblem.implemented
                  ? ` — ${activeProblem.name}`
                  : ''}
              </h2>
              <p className="text-sm text-muted-foreground">
                {categoryEntry.category.description}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {categoryEntry.category.plannedProblems.map((title) => (
                  <span
                    key={title}
                    className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs text-muted-foreground"
                  >
                    {title}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="w-full max-w-5xl flex flex-col items-center gap-6">
              {/* GRID VIEW: input matrix + DP / memo table */}
              {currentFrame?.grid && (
                <DpGrid
                  grid={currentFrame.grid}
                  mode={currentFrame.mode}
                  phaseLabel={currentFrame.phaseLabel}
                  formula={currentFrame.formula}
                  stepKey={currentFrame.stepKey}
                />
              )}

              {/* TABULATION VIEW: Contiguous Array + Straight Top/Bottom Arrows */}
              {mode === 'tabulation' && currentFrame?.cells && (() => {
                const CELL_W = 64;
                const totalW = currentFrame.cells.length * CELL_W;
                const deps = currentFrame.dependencies ?? [];
                const targetIdx = currentFrame.activeIndex;
                const showArrows =
                  deps.length === 2 && targetIdx !== undefined && targetIdx >= 2;
                const xPrev2 = showArrows ? deps[0] * CELL_W + CELL_W / 2 : 0;
                const xPrev1 = showArrows ? deps[1] * CELL_W + CELL_W / 2 : 0;
                const xCurr = showArrows ? targetIdx * CELL_W + CELL_W / 2 : 0;

                return (
                  <div className="w-full flex flex-col items-center overflow-x-auto py-2">
                    <div
                      className="relative flex flex-col items-center"
                      style={{ width: totalW }}
                    >
                      {/* Top straight bracket arrow: dp[i-1] -> dp[i] */}
                      <svg
                        width={totalW}
                        height={44}
                        viewBox={`0 0 ${totalW} 44`}
                        className="overflow-visible"
                      >
                        <defs>
                          <marker
                            id="dp-arrow-top"
                            markerWidth="7"
                            markerHeight="7"
                            refX="5"
                            refY="3.5"
                            orient="auto"
                          >
                            <path
                              d="M 0 0 L 7 3.5 L 0 7 z"
                              fill="var(--viz-bar-comparing-bg)"
                            />
                          </marker>
                        </defs>
                        {showArrows && (
                          <path
                            key={`arrow-top-${deps[1]}-${targetIdx}`}
                            data-dp-arrow="true"
                            d={`M ${xPrev1} 42 L ${xPrev1} 12 L ${xCurr} 12 L ${xCurr} 36`}
                            fill="none"
                            stroke="var(--viz-bar-comparing-bg)"
                            strokeWidth={2.2}
                            strokeLinejoin="round"
                            markerEnd="url(#dp-arrow-top)"
                          />
                        )}
                      </svg>

                      {/* Index row */}
                      <div className="flex" style={{ width: totalW }}>
                        {currentFrame.cells.map((cell) => (
                          <div
                            key={`idx-${cell.id}`}
                            className="w-16 text-center text-[11px] text-muted-foreground pb-1"
                          >
                            {cell.index}
                          </div>
                        ))}
                      </div>

                      {/* Contiguous Array Strip — focused only on curr and prev 2 */}
                      <div
                        className="flex rounded-lg border-2 overflow-hidden shadow-sm"
                        style={{
                          width: totalW,
                          borderColor: 'var(--viz-item-border)',
                        }}
                      >
                        {currentFrame.cells.map((cell, idx) => {
                          const isAct = currentFrame.activeIndex === cell.index;
                          const isDep = deps.includes(cell.index);
                          const isLast = idx === currentFrame.cells!.length - 1;
                          const focusedStatus: DpCellStatus = isAct
                            ? 'computed'
                            : isDep
                            ? 'dependency'
                            : 'default';

                          return (
                            <div
                              key={cell.id}
                              data-dp-animate={isAct ? 'true' : undefined}
                              className="w-16 h-16 flex items-center justify-center text-lg font-bold transition-colors"
                              style={{
                                ...getCellVizStyle(focusedStatus),
                                borderRight: isLast
                                  ? 'none'
                                  : '1.5px solid var(--viz-item-border)',
                              }}
                            >
                              {cell.value}
                            </div>
                          );
                        })}
                      </div>

                      {/* Bottom straight bracket arrow: dp[i-2] -> dp[i] */}
                      <svg
                        width={totalW}
                        height={44}
                        viewBox={`0 0 ${totalW} 44`}
                        className="overflow-visible"
                      >
                        <defs>
                          <marker
                            id="dp-arrow-bottom"
                            markerWidth="7"
                            markerHeight="7"
                            refX="5"
                            refY="3.5"
                            orient="auto"
                          >
                            <path
                              d="M 0 0 L 7 3.5 L 0 7 z"
                              fill="var(--viz-bar-comparing-bg)"
                            />
                          </marker>
                        </defs>
                        {showArrows && (
                          <path
                            key={`arrow-bottom-${deps[0]}-${targetIdx}`}
                            data-dp-arrow="true"
                            d={`M ${xPrev2} 2 L ${xPrev2} 32 L ${xCurr} 32 L ${xCurr} 8`}
                            fill="none"
                            stroke="var(--viz-bar-comparing-bg)"
                            strokeWidth={2.2}
                            strokeLinejoin="round"
                            markerEnd="url(#dp-arrow-bottom)"
                          />
                        )}
                      </svg>

                      {/* Pointer labels below array: i-2, i-1, i */}
                      <div className="flex" style={{ width: totalW }}>
                        {currentFrame.cells.map((cell) => {
                          const isDep2 = deps[0] === cell.index;
                          const isDep1 = deps[1] === cell.index;
                          const isAct = currentFrame.activeIndex === cell.index;
                          const tag = isAct
                            ? `i (${cell.label})`
                            : isDep1
                            ? 'i-1'
                            : isDep2
                            ? 'i-2'
                            : '';
                          return (
                            <div
                              key={`ptr-${cell.id}`}
                              className="w-16 h-5 text-center text-[11px] font-semibold text-muted-foreground"
                            >
                              {tag}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* SPACE OPTIMIZED VIEW */}
              {mode === 'space' && currentFrame?.spaceVars && (
                <div className="w-full flex flex-col items-center gap-6">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {Array.from({ length: nValue + 1 }, (_, i) => {
                      const { prev2, prev1, curr } = currentFrame.spaceVars!;
                      const isCurr = curr.index === i && curr.value !== null;
                      const isP1 = prev1.index === i;
                      const isP2 = prev2.index === i;
                      const tag = isCurr
                        ? 'curr'
                        : isP1
                        ? 'prev1'
                        : isP2
                        ? 'prev2'
                        : '';
                      const status: DpCellStatus = isCurr
                        ? 'active'
                        : isP1 || isP2
                        ? 'dependency'
                        : i < prev2.index
                        ? 'discarded'
                        : 'default';

                      return (
                        <div key={`step-${i}`} className="flex flex-col items-center gap-1">
                          <span className="text-[10px] text-muted-foreground">
                            step {i}
                          </span>
                          <div
                            className="w-11 h-11 rounded-md border flex items-center justify-center text-xs font-semibold"
                            style={getCellVizStyle(status)}
                          >
                            {isCurr
                              ? curr.value
                              : isP1
                              ? prev1.value
                              : isP2
                              ? prev2.value
                              : i < prev2.index
                              ? '×'
                              : '·'}
                          </div>
                          <span className="h-4 text-[10px] text-muted-foreground">
                            {tag}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* 3 O(1) variable cards */}
                  <div className="grid grid-cols-3 gap-4 w-full max-w-md">
                    <div
                      data-dp-animate="true"
                      className="rounded-xl border-2 p-4 text-center"
                      style={getCellVizStyle('dependency')}
                    >
                      <div className="text-xs opacity-85">
                        prev2 (step {currentFrame.spaceVars.prev2.index})
                      </div>
                      <div className="text-2xl font-bold mt-1">
                        {currentFrame.spaceVars.prev2.value}
                      </div>
                    </div>
                    <div
                      data-dp-animate="true"
                      className="rounded-xl border-2 p-4 text-center"
                      style={getCellVizStyle('dependency')}
                    >
                      <div className="text-xs opacity-85">
                        prev1 (step {currentFrame.spaceVars.prev1.index})
                      </div>
                      <div className="text-2xl font-bold mt-1">
                        {currentFrame.spaceVars.prev1.value}
                      </div>
                    </div>
                    <div
                      data-dp-animate="true"
                      className="rounded-xl border-2 p-4 text-center"
                      style={getCellVizStyle(
                        currentFrame.spaceVars.curr.value !== null
                          ? 'computed'
                          : 'default'
                      )}
                    >
                      <div className="text-xs opacity-85">
                        curr (step {currentFrame.spaceVars.curr.index})
                      </div>
                      <div className="text-2xl font-bold mt-1">
                        {currentFrame.spaceVars.curr.value ?? '·'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* MEMOIZATION VIEW */}
              {mode === 'memo' && (
                <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div
                    className="lg:col-span-2 rounded-xl border p-4 min-h-[240px] flex flex-col gap-3"
                    style={{
                      background: 'var(--viz-canvas-bg)',
                      borderColor: 'var(--viz-canvas-border)',
                    }}
                  >
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      Recursion Call Tree (top-down)
                    </div>
                    {memoDepthGroups.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
                        Press Play or Next to trace memo(0)
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        {memoDepthGroups.map(([depth, nodes]) => (
                          <div key={depth} className="flex flex-wrap items-center gap-2">
                            <span className="w-12 text-[10px] text-muted-foreground">
                              d={depth}
                            </span>
                            {nodes.map((node) => (
                              <div
                                key={node.id}
                                data-dp-animate={
                                  node.status === 'active' ? 'true' : undefined
                                }
                                className="rounded-lg border px-2.5 py-1.5 text-xs flex items-center gap-1.5"
                                style={getMemoNodeVizStyle(node.status)}
                              >
                                <span>
                                  {node.label
                                    ? `m${node.label}`
                                    : `m(${node.step})`}
                                </span>
                                <span className="opacity-80">
                                  {node.value !== null ? `= ${node.value}` : '...'}
                                </span>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    className="rounded-xl border p-4 flex flex-col gap-2.5"
                    style={{
                      background: 'var(--viz-canvas-bg)',
                      borderColor: 'var(--viz-canvas-border)',
                    }}
                  >
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      cache (dict)
                    </div>
                    {!currentFrame?.cache ||
                    Object.keys(currentFrame.cache).length === 0 ? (
                      <div className="text-xs text-muted-foreground">
                        {'{ }'}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        {Object.entries(currentFrame.cache).map(([k, v]) => {
                          const isHit =
                            currentFrame.activeCacheKey !== null &&
                            String(currentFrame.activeCacheKey) === k;
                          return (
                            <div
                              key={k}
                              data-dp-animate={isHit ? 'true' : undefined}
                              className="flex items-center justify-between rounded-md border px-3 py-1.5 text-xs font-semibold"
                              style={getCellVizStyle(isHit ? 'cache-hit' : 'default')}
                            >
                              <span>cache[{k}]</span>
                              <span>{v}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Expression & Step Counter BELOW */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {!currentFrame?.grid && currentFrame?.formula && (
                  <code
                    className="rounded-md border px-3 py-1.5 text-sm font-semibold"
                    style={{
                      background: 'var(--viz-ptr-bg)',
                      color: 'var(--viz-ptr-text)',
                      borderColor: 'var(--viz-canvas-border)',
                    }}
                  >
                    {currentFrame.formula}
                  </code>
                )}
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  Step {frames.length > 0 ? frameIndex + 1 : 0} / {frames.length}
                </span>
              </div>

              {/* Final Result Pill */}
              {currentFrame?.result !== null &&
                currentFrame?.result !== undefined && (
                  <div
                    className="rounded-full border px-4 py-1.5 text-sm font-semibold"
                    style={getCellVizStyle('computed')}
                  >
                    Answer: {currentFrame.result}{' '}
                    {currentFrame.resultLabel ?? 'distinct ways'}
                  </div>
                )}
            </div>
          )}
        </div>

        <footer className="footer flex flex-col gap-0 w-full">
          {activeLegend.length > 0 && <ColorLegend entries={activeLegend} />}
          <ControllerFooter
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onPause={handlePause}
            onNext={handleNext}
            onPrev={handlePrev}
            speed={speed}
            onSpeedChange={(v) => setSpeed(v)}
            onSpeedIncrease={() =>
              setSpeed((s) => Math.min(3, +(s + 0.25).toFixed(2)))
            }
            onSpeedDecrease={() =>
              setSpeed((s) => Math.max(0.25, +(s - 0.25).toFixed(2)))
            }
          />
        </footer>
      </div>
    </AlgoBookShell>
  );
};

export default DynamicProgrammingPage;
