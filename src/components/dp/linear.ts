/*

Linear DP:

1. Climbing Stairs
   Problem: You are climbing a staircase with `n` steps. Each time you can either
   climb 1 or 2 steps. In how many distinct ways can you reach the top?
   - Input: Integer `n` (total number of steps, e.g., n = 3)
   - Output: Integer (number of distinct ways, e.g., 3 -> [1+1+1, 1+2, 2+1])
   - Recurrence: ways(i) = ways(i - 1) + ways(i - 2)
   - Base cases: ways(0) = 1, ways(1) = 1

2. House Robber
   Problem: You are given an integer array `nums` representing the amount of money
   in each house along a street. Adjacent houses have connected security systems
   that trigger an alarm if both are robbed on the same night. What is the maximum
   amount of money you can rob without alerting the police?
   - Input: Array `nums` (e.g., [2, 7, 9, 3, 1])
   - Output: Integer (maximum money, e.g., 12 -> rob houses 0, 2, 4: 2 + 9 + 1)
   - Recurrence: rob(i) = max(rob(i - 1), nums[i] + rob(i - 2))
   - Base cases: rob(0) = nums[0], rob(1) = max(nums[0], nums[1])

3. Decode Ways
   Problem: A message containing letters A-Z is encoded to numbers using 'A' -> "1",
   'B' -> "2", ..., 'Z' -> "26". Given a string `s` containing only digits, return
   the total number of ways to decode it.
   - Input: Digit string `s` (e.g., "226")
   - Output: Integer (number of valid decodings, e.g., 3 -> "BZ"(2,26), "VF"(22,6), "BBF"(2,2,6))
   - Recurrence:
     - Single digit valid (`s[i] != '0'`): add ways(i - 1)
     - Two digits valid (`10 <= int(s[i-1..i]) <= 26`): add ways(i - 2)
   - Edge cases: Leading '0' ("06") cannot be decoded -> 0 ways.

*/




/*

Memo Apporch 

Either you can take one step or 2 steps 
simulate both options 
We will found a path when reached n
so 
if step == n:
  return 1 

Guard against recurssion case if step is at n-1 and we do 
step + 1 or step + 2 it exceeds base case which will recure endlessly 
so in any case step > n return 0 
if step > n:
we have exceed top return 0 as it doesnt count towards ans 
  return 0 
Given at step:step 
Take 1 step : step + 1
Take 2 step : step + 2
cache result 
cache[step] = memo(step+1) + memo(step+2)


*/


/*

tabulation Apporch
Given current apporch
def memo(step):

  if step == n:
    return 1

  if step > n:
    return 0 

  cache[step] = memo(step+1) + memo(step+2)

  return cache[step]

so here importabt part 
cache[ans] = memo(step+1) + memo(step+2)
so it means curr ans is dependent of next and its next 
This is recure till they hit a base case 
so at step == n-1 
ans = memo(n-1+1) -> returns 1  + memo(n-1+2) -> returns 0 
from step n-1 there is only one ways to reach top so ans = 1
n - 2 now 
ans = memo(n-2+1) + memo(n-2+2) so memo(n-1) -> 1 + memo(n) -> 1 
ans = 2 
like this every though it looks like we are take add of next and its next inreality
we hit base case and build on top of those 
so same thing can be done in reverse manner without recursion 
if n <= 1: return 1
dp = [0]*(n+1)
representing each of step possibile
dp[0] = 1
dp[1] = 1
so to reach step 0 only 1 way (stay at ground)
to reach step 1 there is 1 way (take 1 step)
for i in range(2, n+1):
  dp[i] = dp[i-1] + dp[i-2]
each step aggrats everything like 
say for step 4
we count to reach dp[step] -> dp[4]
how can we reach it if we came from its prev step dp[3] or before that dp[2] 
dp[3] counts dp[2] dp[1] recurively so we have to solve 
curr = dp[curr-1] + dp[curr-2]
and all its prev would have been solved already as we are iterating forward 
*/



import type {
  DpArrayCell,
  DpFrame,
  DpMemoNode,
  DpMode,
  DpProblemSpec,
} from './dpConfig';

export type LinearProblemId = 'climb-stairs' | 'house-robber' | 'decode-ways';

export type LinearProblemSpec = DpProblemSpec & { id: LinearProblemId };


/*

Space Optimization Approach:
Look at the tabulation formula:
  dp[i] = dp[i - 1] + dp[i - 2]

Notice that to calculate `dp[i]`, we ONLY ever need the previous 2 values:
  - `prev1` = dp[i - 1] (1 step before)
  - `prev2` = dp[i - 2] (2 steps before)

We never look at `dp[i - 3]` or anything older ever again.
So instead of storing an entire `dp` array of size `n + 1` (O(n) space),
we just keep 2 variables and slide them forward each iteration (O(1) space):

  Step:   0    1    2    3    4
  ways:   1    1    2    3    5
         p2   p1  curr
              p2   p1  curr
                   p2   p1  curr

At each step from 2 to n:
  curr = prev1 + prev2
  prev2 = prev1
  prev1 = curr

*/

const makeTabCells = (
  n: number,
  values: Array<number | null>,
  statuses: DpArrayCell['status'][]
): DpArrayCell[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `dp-${i}`,
    index: i,
    label: `dp[${i}]`,
    value: values[i] ?? 0,
    status: statuses[i] ?? 'default',
  }));

/** Builds step-by-step frames for Climbing Stairs in Memoization mode. */
export const buildClimbStairsMemoFrames = (n: number): DpFrame[] => {
  const frames: DpFrame[] = [];
  const cache: Record<number, number> = {};
  const nodes: DpMemoNode[] = [];
  let nodeSeq = 0;

  const cloneNodes = (): DpMemoNode[] => nodes.map((node) => ({ ...node }));

  frames.push({
    mode: 'memo',
    stepKey: 'init',
    phaseLabel: `Start memo(0) to reach step ${n}`,
    formula: `climb_stairs(${n}) -> memo(0)`,
    memoNodes: [],
    cache: {},
    activeCacheKey: null,
    result: null,
  });

  const dfs = (step: number, parentId: string | null, depth: number): number => {
    const id = `m-${++nodeSeq}`;
    const node: DpMemoNode = {
      id,
      step,
      parentId,
      depth,
      value: null,
      status: 'active',
    };
    nodes.push(node);

    frames.push({
      mode: 'memo',
      stepKey: 'call',
      phaseLabel: `Call memo(${step})`,
      formula: `memo(${step})`,
      memoNodes: cloneNodes(),
      cache: { ...cache },
      activeCacheKey: null,
      result: null,
    });

    if (step in cache) {
      node.value = cache[step];
      node.status = 'cache-hit';
      frames.push({
        mode: 'memo',
        stepKey: 'cache-hit',
        phaseLabel: `Cache hit! memo(${step}) = ${cache[step]}`,
        formula: `cache[${step}] -> ${cache[step]}`,
        memoNodes: cloneNodes(),
        cache: { ...cache },
        activeCacheKey: step,
        result: null,
      });
      return cache[step];
    }

    if (step > n) {
      node.value = 0;
      node.status = 'exceeded';
      frames.push({
        mode: 'memo',
        stepKey: 'base-exceed',
        phaseLabel: `step ${step} > ${n}: overshoot, return 0`,
        formula: `step > ${n} -> 0`,
        memoNodes: cloneNodes(),
        cache: { ...cache },
        activeCacheKey: null,
        result: null,
      });
      return 0;
    }

    if (step === n) {
      node.value = 1;
      node.status = 'base';
      frames.push({
        mode: 'memo',
        stepKey: 'base-reach',
        phaseLabel: `Reached step ${n}: return 1 way`,
        formula: `step == ${n} -> 1`,
        memoNodes: cloneNodes(),
        cache: { ...cache },
        activeCacheKey: null,
        result: null,
      });
      return 1;
    }

    const left = dfs(step + 1, id, depth + 1);
    const right = dfs(step + 2, id, depth + 1);
    const ans = left + right;
    cache[step] = ans;
    node.value = ans;
    node.status = 'resolved';

    frames.push({
      mode: 'memo',
      stepKey: 'store',
      phaseLabel: `memo(${step}) = memo(${step + 1}) + memo(${step + 2}) = ${left} + ${right} = ${ans}`,
      formula: `cache[${step}] = ${left} + ${right} = ${ans}`,
      memoNodes: cloneNodes(),
      cache: { ...cache },
      activeCacheKey: step,
      result: step === 0 ? ans : null,
    });

    return ans;
  };

  const total = dfs(0, null, 0);

  frames.push({
    mode: 'memo',
    stepKey: 'done',
    phaseLabel: `Done! Total ways to climb ${n} stairs = ${total}`,
    formula: `return ${total}`,
    memoNodes: cloneNodes(),
    cache: { ...cache },
    activeCacheKey: 0,
    result: total,
  });

  return frames;
};

/** Builds step-by-step frames for Climbing Stairs in Tabulation mode. */
export const buildClimbStairsTabFrames = (n: number): DpFrame[] => {
  const frames: DpFrame[] = [];
  const values: Array<number | null> = Array(n).fill(0);
  const statuses: DpArrayCell['status'][] = Array(n).fill('default');

  frames.push({
    mode: 'tabulation',
    stepKey: 'init',
    phaseLabel: `Initialize dp[0..${n - 1}] with all 0s — each cell dp[i] will store the ways to reach stair ${n === 1 ? '1' : 'i + 1'}.`,
    formula: `dp = [0] * ${n}`,
    cells: makeTabCells(n, values, statuses),
    dependencies: [],
    result: null,
  });

  // Base case 1: dp[0] = 1
  values[0] = 1;
  statuses[0] = 'base';
  frames.push({
    mode: 'tabulation',
    stepKey: 'base',
    phaseLabel:
      'dp[0] = 1: To climb 1 stair, there is only 1 way (take a single 1-step).',
    formula: 'dp[0] = 1',
    cells: makeTabCells(n, values, statuses),
    dependencies: [],
    activeIndex: 0,
    result: n === 1 ? 1 : null,
  });

  if (n === 1) {
    frames.push({
      mode: 'tabulation',
      stepKey: 'done',
      phaseLabel: 'Done! For n = 1 stair, return dp[0] = 1 way.',
      formula: 'return dp[0] -> 1',
      cells: makeTabCells(n, values, ['active']),
      dependencies: [],
      activeIndex: 0,
      result: 1,
    });
    return frames;
  }

  // Base case 2: dp[1] = 2
  values[1] = 2;
  statuses[1] = 'base';
  frames.push({
    mode: 'tabulation',
    stepKey: 'base',
    phaseLabel:
      'dp[1] = 2: To climb 2 stairs, there are 2 ways (1+1 or a direct 2-step).',
    formula: 'dp[1] = 2',
    cells: makeTabCells(n, values, statuses),
    dependencies: [],
    activeIndex: 1,
    result: n === 2 ? 2 : null,
  });

  for (let i = 2; i < n; i++) {
    const v1 = values[i - 1] ?? 0;
    const v2 = values[i - 2] ?? 0;
    const sum = v1 + v2;

    const focusStatuses: DpArrayCell['status'][] = statuses.map((s) =>
      s === 'active' ? 'computed' : s
    );
    focusStatuses[i - 2] = 'dependency';
    focusStatuses[i - 1] = 'dependency';
    focusStatuses[i] = 'active';

    // Sub-step A: Show arrows from dp[i-2] and dp[i-1] -> dp[i] before writing sum
    frames.push({
      mode: 'tabulation',
      stepKey: 'compute',
      phaseLabel: `To reach stair ${i + 1} (dp[${i}]), we can step +1 from stair ${i} (dp[${i - 1}] = ${v1}) or jump +2 from stair ${i - 1} (dp[${i - 2}] = ${v2}).`,
      formula: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${v1} + ${v2} = ?`,
      cells: makeTabCells(n, values, focusStatuses),
      dependencies: [i - 2, i - 1],
      activeIndex: i,
      result: null,
    });

    // Sub-step B: Fill dp[i] with the sum
    values[i] = sum;
    frames.push({
      mode: 'tabulation',
      stepKey: 'compute',
      phaseLabel: `Filled dp[${i}] = ${v1} + ${v2} = ${sum} total ways to reach stair ${i + 1}.`,
      formula: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${v1} + ${v2} = ${sum}`,
      cells: makeTabCells(n, values, focusStatuses),
      dependencies: [i - 2, i - 1],
      activeIndex: i,
      result: i === n - 1 ? sum : null,
    });

    statuses[i] = 'computed';
  }

  const finalStatuses: DpArrayCell['status'][] = statuses.map((_, idx) =>
    idx === n - 1 ? 'active' : 'computed'
  );
  frames.push({
    mode: 'tabulation',
    stepKey: 'done',
    phaseLabel: `Done! Total ways to reach stair ${n} = dp[${n - 1}] = ${values[n - 1]}.`,
    formula: `return dp[${n - 1}] -> ${values[n - 1]}`,
    cells: makeTabCells(n, values, finalStatuses),
    dependencies: [],
    activeIndex: n - 1,
    result: values[n - 1],
  });

  return frames;
};

/** Builds step-by-step frames for Climbing Stairs in Space-Optimized mode. */
export const buildClimbStairsSpaceFrames = (n: number): DpFrame[] => {
  const frames: DpFrame[] = [];

  if (n <= 1) {
    frames.push({
      mode: 'space',
      stepKey: 'done',
      phaseLabel: `Base case (n = ${n}): return 1 way`,
      formula: 'if n <= 1: return 1',
      spaceVars: {
        prev2: { index: 0, value: 1 },
        prev1: { index: 1, value: 1 },
        curr: { index: n, value: 1 },
      },
      result: 1,
    });
    return frames;
  }

  let prev2 = 1;
  let prev1 = 1;

  frames.push({
    mode: 'space',
    stepKey: 'init',
    phaseLabel: 'Keep only 2 variables: prev2 = 1 (step 0), prev1 = 1 (step 1)',
    formula: 'prev2 = 1, prev1 = 1',
    spaceVars: {
      prev2: { index: 0, value: prev2 },
      prev1: { index: 1, value: prev1 },
      curr: { index: 2, value: null },
    },
    result: null,
  });

  for (let i = 2; i <= n; i++) {
    const curr = prev1 + prev2;
    frames.push({
      mode: 'space',
      stepKey: 'compute',
      phaseLabel: `Step ${i}: curr = prev1 + prev2 = ${prev1} + ${prev2} = ${curr}`,
      formula: `curr = ${prev1} + ${prev2} = ${curr}`,
      spaceVars: {
        prev2: { index: i - 2, value: prev2 },
        prev1: { index: i - 1, value: prev1 },
        curr: { index: i, value: curr },
      },
      result: i === n ? curr : null,
    });

    prev2 = prev1;
    prev1 = curr;

    frames.push({
      mode: 'space',
      stepKey: 'shift',
      phaseLabel: `Slide window: prev2 = ${prev2} (step ${i - 1}), prev1 = ${prev1} (step ${i})`,
      formula: `prev2 = ${prev2}, prev1 = ${prev1}`,
      spaceVars: {
        prev2: { index: i - 1, value: prev2 },
        prev1: { index: i, value: prev1 },
        curr: { index: i, value: curr },
      },
      result: i === n ? prev1 : null,
    });
  }

  frames.push({
    mode: 'space',
    stepKey: 'done',
    phaseLabel: `Done! O(1) space answer = prev1 = ${prev1}`,
    formula: `return prev1 -> ${prev1}`,
    spaceVars: {
      prev2: { index: n - 1, value: prev2 },
      prev1: { index: n, value: prev1 },
      curr: { index: n, value: prev1 },
    },
    result: prev1,
  });

  return frames;
};

export const buildClimbStairsFrames = (n: number, mode: DpMode): DpFrame[] => {
  switch (mode) {
    case 'memo':
      return buildClimbStairsMemoFrames(n);
    case 'tabulation':
      return buildClimbStairsTabFrames(n);
    case 'space':
      return buildClimbStairsSpaceFrames(n);
  }
};

export const LINEAR_DP_PROBLEMS: Record<LinearProblemId, LinearProblemSpec> = {
  'climb-stairs': {
    id: 'climb-stairs',
    name: 'Climbing Stairs',
    layout: 'linear',
    implemented: true,
    defaultN: 5,
    minN: 1,
    maxN: 8,
    inputLabel: 'n',
    buildFrames: buildClimbStairsFrames,
  },
  'house-robber': {
    id: 'house-robber',
    name: 'House Robber',
    layout: 'linear',
    implemented: false,
    defaultN: 5,
    minN: 1,
    maxN: 8,
    inputLabel: 'n',
    buildFrames: () => [],
  },
  'decode-ways': {
    id: 'decode-ways',
    name: 'Decode Ways',
    layout: 'linear',
    implemented: false,
    defaultN: 5,
    minN: 1,
    maxN: 8,
    inputLabel: 'n',
    buildFrames: () => [],
  },
};