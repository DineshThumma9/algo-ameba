import type { AlgoImplementations } from '../algoInfo';

/** Maximal Square — top-down memoization. */
export const maximalSquareMemoImpl: AlgoImplementations = {
  python: `def maximal_square(matrix):
    rows, cols = len(matrix), len(matrix[0])
    cache = {}
    best = 0
    def memo(r, c):
        if (r, c) in cache:
            return cache[(r, c)]
        if r >= rows or c >= cols:
            return 0
        if matrix[r][c] == 0:
            cache[(r, c)] = 0
            return 0
        side = 1 + min(memo(r + 1, c), memo(r, c + 1), memo(r + 1, c + 1))
        cache[(r, c)] = side
        return side
    for r in range(rows):
        for c in range(cols):
            best = max(best, memo(r, c))
    return best * best`,
  javascript: `function maximalSquare(matrix) {
  const rows = matrix.length, cols = matrix[0].length;
  const cache = new Map();
  let best = 0;
  function memo(r, c) {
    const key = \`\${r},\${c}\`;
    if (cache.has(key)) return cache.get(key);
    if (r >= rows || c >= cols) return 0;
    if (matrix[r][c] === 0) { cache.set(key, 0); return 0; }
    const side = 1 + Math.min(memo(r + 1, c), memo(r, c + 1), memo(r + 1, c + 1));
    cache.set(key, side);
    return side;
  }
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      best = Math.max(best, memo(r, c));
  return best * best;
}`,
  java: `int maximalSquare(int[][] matrix) {
  int rows = matrix.length, cols = matrix[0].length;
  Map<String, Integer> cache = new HashMap<>();
  int[] best = {0};
  for (int r = 0; r < rows; r++)
    for (int c = 0; c < cols; c++)
      best[0] = Math.max(best[0], memo(r, c, matrix, cache));
  return best[0] * best[0];
}
int memo(int r, int c, int[][] matrix, Map<String, Integer> cache) {
  String key = r + "," + c;
  if (cache.containsKey(key)) return cache.get(key);
  if (r >= matrix.length || c >= matrix[0].length) return 0;
  if (matrix[r][c] == 0) { cache.put(key, 0); return 0; }
  int side = 1 + Math.min(memo(r + 1, c, matrix, cache),
      Math.min(memo(r, c + 1, matrix, cache), memo(r + 1, c + 1, matrix, cache)));
  cache.put(key, side);
  return side;
}`,
  cpp: `int memo(int r, int c, vector<vector<int>>& m, unordered_map<string, int>& cache) {
  string key = to_string(r) + "," + to_string(c);
  if (cache.count(key)) return cache[key];
  if (r >= m.size() || c >= m[0].size()) return 0;
  if (m[r][c] == 0) return cache[key] = 0;
  int side = 1 + min({memo(r + 1, c, m, cache), memo(r, c + 1, m, cache),
                      memo(r + 1, c + 1, m, cache)});
  return cache[key] = side;
}
int maximalSquare(vector<vector<int>>& m) {
  unordered_map<string, int> cache;
  int best = 0;
  for (int r = 0; r < m.size(); r++)
    for (int c = 0; c < m[0].size(); c++)
      best = max(best, memo(r, c, m, cache));
  return best * best;
}`,
  golang: `func maximalSquare(matrix [][]int) int {
  rows, cols := len(matrix), len(matrix[0])
  cache := map[string]int{}
  var memo func(int, int) int
  memo = func(r, c int) int {
    key := fmt.Sprintf("%d,%d", r, c)
    if v, ok := cache[key]; ok { return v }
    if r >= rows || c >= cols { return 0 }
    if matrix[r][c] == 0 { cache[key] = 0; return 0 }
    side := 1 + min(memo(r+1, c), min(memo(r, c+1), memo(r+1, c+1)))
    cache[key] = side
    return side
  }
  best := 0
  for r := 0; r < rows; r++ {
    for c := 0; c < cols; c++ {
      if v := memo(r, c); v > best { best = v }
    }
  }
  return best * best
}`,
};

/** Maximal Square — bottom-up tabulation. */
export const maximalSquareTabImpl: AlgoImplementations = {
  python: `def maximal_square(matrix):
    rows, cols = len(matrix), len(matrix[0])
    dp = [[0] * cols for _ in range(rows)]
    best = 0
    for r in range(rows):
        for c in range(cols):
            if matrix[r][c] == 0:
                dp[r][c] = 0
                continue
            if r == 0 or c == 0:
                dp[r][c] = 1
            else:
                dp[r][c] = 1 + min(dp[r-1][c], dp[r][c-1], dp[r-1][c-1])
            best = max(best, dp[r][c])
    return best * best`,
  javascript: `function maximalSquare(matrix) {
  const rows = matrix.length, cols = matrix[0].length;
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(0));
  let best = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (matrix[r][c] === 0) continue;
      if (r === 0 || c === 0) dp[r][c] = 1;
      else dp[r][c] = 1 + Math.min(dp[r-1][c], dp[r][c-1], dp[r-1][c-1]);
      best = Math.max(best, dp[r][c]);
    }
  }
  return best * best;
}`,
  java: `int maximalSquare(int[][] matrix) {
  int rows = matrix.length, cols = matrix[0].length;
  int[][] dp = new int[rows][cols];
  int best = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (matrix[r][c] == 0) continue;
      if (r == 0 || c == 0) dp[r][c] = 1;
      else dp[r][c] = 1 + Math.min(dp[r-1][c], Math.min(dp[r][c-1], dp[r-1][c-1]));
      best = Math.max(best, dp[r][c]);
    }
  }
  return best * best;
}`,
  cpp: `int maximalSquare(vector<vector<int>>& matrix) {
  int rows = matrix.size(), cols = matrix[0].size();
  vector<vector<int>> dp(rows, vector<int>(cols, 0));
  int best = 0;
  for (int r = 0; r < rows; r++) {
    for (int c = 0; c < cols; c++) {
      if (matrix[r][c] == 0) continue;
      if (r == 0 || c == 0) dp[r][c] = 1;
      else dp[r][c] = 1 + min({dp[r-1][c], dp[r][c-1], dp[r-1][c-1]});
      best = max(best, dp[r][c]);
    }
  }
  return best * best;
}`,
  golang: `func maximalSquare(matrix [][]int) int {
  rows, cols := len(matrix), len(matrix[0])
  dp := make([][]int, rows)
  for i := range dp { dp[i] = make([]int, cols) }
  best := 0
  for r := 0; r < rows; r++ {
    for c := 0; c < cols; c++ {
      if matrix[r][c] == 0 { continue }
      if r == 0 || c == 0 { dp[r][c] = 1
      } else { dp[r][c] = 1 + min(dp[r-1][c], min(dp[r][c-1], dp[r-1][c-1])) }
      if dp[r][c] > best { best = dp[r][c] }
    }
  }
  return best * best
}`,
};

/** Maximal Square — O(cols) rolling-row space optimization. */
export const maximalSquareSpaceImpl: AlgoImplementations = {
  python: `def maximal_square(matrix):
    rows, cols = len(matrix), len(matrix[0])
    dp = [0] * cols
    best = 0
    for r in range(rows):
        diag = 0
        for c in range(cols):
            up = dp[c]
            left = dp[c - 1] if c > 0 else 0
            if matrix[r][c] == 0:
                dp[c] = 0
            elif r == 0 or c == 0:
                dp[c] = 1
            else:
                dp[c] = 1 + min(up, left, diag)
            best = max(best, dp[c])
            diag = up
    return best * best`,
  javascript: `function maximalSquare(matrix) {
  const rows = matrix.length, cols = matrix[0].length;
  const dp = new Array(cols).fill(0);
  let best = 0;
  for (let r = 0; r < rows; r++) {
    let diag = 0;
    for (let c = 0; c < cols; c++) {
      const up = dp[c], left = c > 0 ? dp[c - 1] : 0;
      if (matrix[r][c] === 0) dp[c] = 0;
      else if (r === 0 || c === 0) dp[c] = 1;
      else dp[c] = 1 + Math.min(up, left, diag);
      best = Math.max(best, dp[c]);
      diag = up;
    }
  }
  return best * best;
}`,
  java: `int maximalSquare(int[][] matrix) {
  int rows = matrix.length, cols = matrix[0].length;
  int[] dp = new int[cols];
  int best = 0;
  for (int r = 0; r < rows; r++) {
    int diag = 0;
    for (int c = 0; c < cols; c++) {
      int up = dp[c], left = c > 0 ? dp[c - 1] : 0;
      if (matrix[r][c] == 0) dp[c] = 0;
      else if (r == 0 || c == 0) dp[c] = 1;
      else dp[c] = 1 + Math.min(up, Math.min(left, diag));
      best = Math.max(best, dp[c]);
      diag = up;
    }
  }
  return best * best;
}`,
  cpp: `int maximalSquare(vector<vector<int>>& matrix) {
  int rows = matrix.size(), cols = matrix[0].size();
  vector<int> dp(cols, 0);
  int best = 0;
  for (int r = 0; r < rows; r++) {
    int diag = 0;
    for (int c = 0; c < cols; c++) {
      int up = dp[c], left = c > 0 ? dp[c - 1] : 0;
      if (matrix[r][c] == 0) dp[c] = 0;
      else if (r == 0 || c == 0) dp[c] = 1;
      else dp[c] = 1 + min({up, left, diag});
      best = max(best, dp[c]);
      diag = up;
    }
  }
  return best * best;
}`,
  golang: `func maximalSquare(matrix [][]int) int {
  rows, cols := len(matrix), len(matrix[0])
  dp := make([]int, cols)
  best := 0
  for r := 0; r < rows; r++ {
    diag := 0
    for c := 0; c < cols; c++ {
      up, left := dp[c], 0
      if c > 0 { left = dp[c-1] }
      if matrix[r][c] == 0 { dp[c] = 0
      } else if r == 0 || c == 0 { dp[c] = 1
      } else { dp[c] = 1 + min(up, min(left, diag)) }
      if dp[c] > best { best = dp[c] }
      diag = up
    }
  }
  return best * best
}`,
};
