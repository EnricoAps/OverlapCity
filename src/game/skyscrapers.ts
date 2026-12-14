export type GridSize = 4 | 5 | 6;

export interface Clues {
  top: (number | null)[];
  bottom: (number | null)[];
  left: (number | null)[];
  right: (number | null)[];
}

export interface Puzzle {
  id: string;
  size: GridSize;
  difficulty: 'easy' | 'standard' | 'challenging' | 'hard';
  titleKey?: string;
  clues: Clues;
  givens: number[][];
  solution: number[][];
}

export type ClueStatus = 'empty' | 'partial' | 'satisfied' | 'violated';

export interface BoardEvaluation {
  isComplete: boolean;
  isSolved: boolean;
  conflictCells: Set<string>;
  clueStatuses: {
    top: ClueStatus[];
    bottom: ClueStatus[];
    left: ClueStatus[];
    right: ClueStatus[];
  };
}

export function createEmptyGrid(size: number): number[][] {
  return Array.from({ length: size }, () => Array(size).fill(0));
}

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

export function countVisibleTowers(line: number[]): number {
  let maxSoFar = 0;
  let visible = 0;
  for (const h of line) {
    if (h > maxSoFar) {
      visible += 1;
      maxSoFar = h;
    }
  }
  return visible;
}

export function computeCluesFromSolution(solution: number[][]): {
  top: number[];
  bottom: number[];
  left: number[];
  right: number[];
} {
  const n = solution.length;
  const top: number[] = [];
  const bottom: number[] = [];
  const left: number[] = [];
  const right: number[] = [];

  for (let c = 0; c < n; c++) {
    const col = solution.map((row) => row[c]);
    top.push(countVisibleTowers(col));
    bottom.push(countVisibleTowers([...col].reverse()));
  }

  for (let r = 0; r < n; r++) {
    const row = solution[r];
    left.push(countVisibleTowers(row));
    right.push(countVisibleTowers([...row].reverse()));
  }

  return { top, bottom, left, right };
}

function shuffleArray<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function generateLatinSquare(size: number, rng: () => number = Math.random): number[][] {
  const grid = createEmptyGrid(size);
  const rowMask = Array(size).fill(0);
  const colMask = Array(size).fill(0);
  const values = Array.from({ length: size }, (_, i) => i + 1);

  function backtrack(idx: number): boolean {
    if (idx === size * size) return true;
    const r = Math.floor(idx / size);
    const c = idx % size;
    const candidates = shuffleArray(values, rng);
    for (const v of candidates) {
      const bit = 1 << v;
      if ((rowMask[r] & bit) !== 0 || (colMask[c] & bit) !== 0) continue;
      grid[r][c] = v;
      rowMask[r] |= bit;
      colMask[c] |= bit;
      if (backtrack(idx + 1)) return true;
      grid[r][c] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;
    }
    return false;
  }

  backtrack(0);
  return grid;
}

function isLineClueFeasible(line: number[], clue: number | null, n: number): boolean {
  if (clue === null) return true;
  if (!line.includes(0)) {
    return countVisibleTowers(line) === clue;
  }

  if (line[0] === n && clue > 1) return false;
  if (line[0] !== 0 && clue === 1 && line[0] !== n) return false;

  let maxPrefix = 0;
  let visiblePrefix = 0;
  let firstZeroIdx = -1;
  const used = new Set<number>();
  for (let i = 0; i < n; i++) {
    const v = line[i];
    if (v !== 0) {
      used.add(v);
    } else if (firstZeroIdx === -1) {
      firstZeroIdx = i;
    }
  }

  for (let i = 0; i < n; i++) {
    const v = line[i];
    if (v === 0) break;
    if (v > maxPrefix) {
      visiblePrefix += 1;
      maxPrefix = v;
    }
  }

  if (visiblePrefix > clue) return false;

  let remainingHigher = 0;
  for (let h = maxPrefix + 1; h <= n; h++) {
    if (!used.has(h)) remainingHigher += 1;
  }
  const zerosAfter = line.slice(firstZeroIdx).filter((v) => v === 0).length;
  let fixedHigherAfter = 0;
  let runningFixedMax = maxPrefix;
  for (let i = firstZeroIdx + 1; i < n; i++) {
    const v = line[i];
    if (v > runningFixedMax) {
      fixedHigherAfter += 1;
      runningFixedMax = v;
    }
  }
  const maxPossibleVisible =
    visiblePrefix + Math.min(zerosAfter + fixedHigherAfter, remainingHigher + fixedHigherAfter);
  if (maxPossibleVisible < clue) return false;

  return true;
}

export function countSolutions(
  size: number,
  clues: Clues,
  givens?: number[][],
  maxSolutions = 2,
): number {
  const grid = givens ? cloneGrid(givens) : createEmptyGrid(size);
  const rowMask = Array(size).fill(0);
  const colMask = Array(size).fill(0);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const val = grid[r][c];
      if (val !== 0) {
        const bit = 1 << val;
        if ((rowMask[r] & bit) !== 0 || (colMask[c] & bit) !== 0) {
          return 0;
        }
        rowMask[r] |= bit;
        colMask[c] |= bit;
      }
    }
  }

  let solutions = 0;

  function checkCellClues(r: number, c: number): boolean {
    const row = grid[r];
    if (!isLineClueFeasible(row, clues.left[r], size)) return false;
    if (!isLineClueFeasible([...row].reverse(), clues.right[r], size)) return false;

    const col = grid.map((gr) => gr[c]);
    if (!isLineClueFeasible(col, clues.top[c], size)) return false;
    if (!isLineClueFeasible([...col].reverse(), clues.bottom[c], size)) return false;

    return true;
  }

  function findNextCell(): { r: number; c: number; candidates: number[] } | null {
    let best: { r: number; c: number; candidates: number[] } | null = null;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] !== 0) continue;
        const usedMask = rowMask[r] | colMask[c];
        const candidates: number[] = [];
        for (let v = 1; v <= size; v++) {
          if ((usedMask & (1 << v)) === 0) {
            candidates.push(v);
          }
        }
        if (candidates.length === 0) {
          return { r, c, candidates: [] };
        }
        if (!best || candidates.length < best.candidates.length) {
          best = { r, c, candidates };
          if (candidates.length === 1) return best;
        }
      }
    }
    return best;
  }

  function backtrack(): void {
    if (solutions >= maxSolutions) return;
    const next = findNextCell();
    if (!next) {
      solutions += 1;
      return;
    }
    if (next.candidates.length === 0) return;

    const { r, c, candidates } = next;
    for (const v of candidates) {
      const bit = 1 << v;
      grid[r][c] = v;
      rowMask[r] |= bit;
      colMask[c] |= bit;

      if (checkCellClues(r, c)) {
        backtrack();
      }

      grid[r][c] = 0;
      rowMask[r] &= ~bit;
      colMask[c] &= ~bit;

      if (solutions >= maxSolutions) return;
    }
  }

  for (let i = 0; i < size; i++) {
    const row = grid[i];
    if (!isLineClueFeasible(row, clues.left[i], size)) return 0;
    if (!isLineClueFeasible([...row].reverse(), clues.right[i], size)) return 0;
    const col = grid.map((gr) => gr[i]);
    if (!isLineClueFeasible(col, clues.top[i], size)) return 0;
    if (!isLineClueFeasible([...col].reverse(), clues.bottom[i], size)) return 0;
  }

  backtrack();
  return solutions;
}

export function generatePuzzle(
  size: 4 | 5,
  rng: () => number = Math.random,
  idPrefix = 'gen',
): Puzzle {
  const solution = generateLatinSquare(size, rng);
  const fullClues = computeCluesFromSolution(solution);
  const clues: Clues = {
    top: [...fullClues.top],
    bottom: [...fullClues.bottom],
    left: [...fullClues.left],
    right: [...fullClues.right],
  };
  const givens = createEmptyGrid(size);

  type EdgePos = { edge: keyof Clues; idx: number };
  const positions: EdgePos[] = [];
  for (let i = 0; i < size; i++) {
    positions.push({ edge: 'top', idx: i });
    positions.push({ edge: 'bottom', idx: i });
    positions.push({ edge: 'left', idx: i });
    positions.push({ edge: 'right', idx: i });
  }

  const shuffledPositions = shuffleArray(positions, rng);
  const targetRemovals = size === 4 ? 6 : 8;
  let removed = 0;

  for (const pos of shuffledPositions) {
    if (removed >= targetRemovals) break;
    const prev = clues[pos.edge][pos.idx];
    clues[pos.edge][pos.idx] = null;
    if (countSolutions(size, clues, givens, 2) === 1) {
      removed += 1;
    } else {
      clues[pos.edge][pos.idx] = prev;
    }
  }

  if (countSolutions(size, clues, givens, 2) > 1) {
    const cells = shuffleArray(
      Array.from({ length: size * size }, (_, k) => ({
        r: Math.floor(k / size),
        c: k % size,
      })),
      rng,
    );
    for (const cell of cells) {
      givens[cell.r][cell.c] = solution[cell.r][cell.c];
      if (countSolutions(size, clues, givens, 2) === 1) {
        break;
      }
    }
  }

  return {
    id: `${idPrefix}-${size}x${size}-${Math.floor(rng() * 1_000_000)}`,
    size,
    difficulty: size === 4 ? 'standard' : 'challenging',
    clues,
    givens,
    solution,
  };
}

export const EASY_TUTORIAL_4X4_PUZZLE: Puzzle = (() => {
  const solution = [
    [1, 2, 3, 4],
    [2, 4, 1, 3],
    [3, 1, 4, 2],
    [4, 3, 2, 1],
  ];
  const clues = computeCluesFromSolution(solution);
  const givens = [
    [1, 0, 3, 4],
    [0, 4, 1, 0],
    [3, 1, 0, 2],
    [4, 0, 2, 1],
  ];
  return {
    id: '4x4-tutorial-easy',
    size: 4,
    difficulty: 'easy',
    clues,
    givens,
    solution,
  };
})();

function buildCurated6x6(
  id: string,
  solution: number[][],
  mask: {
    top: (number | null)[];
    bottom: (number | null)[];
    left: (number | null)[];
    right: (number | null)[];
  },
  givensCoords: [number, number][] = [],
): Puzzle {
  const full = computeCluesFromSolution(solution);
  const clues: Clues = {
    top: mask.top.map((v, i) => (v === null ? null : full.top[i])),
    bottom: mask.bottom.map((v, i) => (v === null ? null : full.bottom[i])),
    left: mask.left.map((v, i) => (v === null ? null : full.left[i])),
    right: mask.right.map((v, i) => (v === null ? null : full.right[i])),
  };
  const givens = createEmptyGrid(6);
  for (const [r, c] of givensCoords) {
    givens[r][c] = solution[r][c];
  }
  return {
    id,
    size: 6,
    difficulty: 'hard',
    clues,
    givens,
    solution,
  };
}

export const HARD_6X6_PUZZLES: Puzzle[] = [
  buildCurated6x6(
    '6x6-monolith',
    [
      [6, 5, 4, 3, 2, 1],
      [1, 2, 5, 6, 4, 3],
      [5, 4, 6, 1, 3, 2],
      [2, 1, 3, 5, 6, 4],
      [3, 6, 2, 4, 1, 5],
      [4, 3, 1, 2, 5, 6],
    ],
    {
      top: [1, 1, 1, 1, 1, 1],
      bottom: [null, null, 1, null, null, null],
      left: [null, null, null, 1, null, 1],
      right: [1, 1, 1, null, 1, 1],
    },
  ),
  buildCurated6x6(
    '6x6-citadel',
    [
      [2, 1, 3, 4, 5, 6],
      [4, 6, 2, 3, 1, 5],
      [3, 2, 5, 1, 6, 4],
      [1, 4, 6, 5, 3, 2],
      [5, 3, 4, 6, 2, 1],
      [6, 5, 1, 2, 4, 3],
    ],
    {
      top: [null, null, 1, 1, null, 1],
      bottom: [1, null, 1, 1, 1, 1],
      left: [1, null, 1, 1, null, null],
      right: [null, 1, null, 1, 1, null],
    },
  ),
  buildCurated6x6(
    '6x6-obelisk',
    [
      [4, 3, 2, 1, 5, 6],
      [5, 2, 1, 6, 3, 4],
      [6, 5, 4, 3, 1, 2],
      [1, 6, 3, 4, 2, 5],
      [3, 4, 5, 2, 6, 1],
      [2, 1, 6, 5, 4, 3],
    ],
    {
      top: [null, 1, 1, 1, 1, 1],
      bottom: [null, null, 1, null, null, null],
      left: [1, 1, null, null, 1, 1],
      right: [1, null, 1, 1, null, 1],
    },
  ),
  buildCurated6x6(
    '6x6-metropolis',
    [
      [4, 1, 3, 6, 5, 2],
      [5, 6, 4, 3, 2, 1],
      [3, 2, 1, 4, 6, 5],
      [6, 4, 5, 2, 1, 3],
      [1, 3, 2, 5, 4, 6],
      [2, 5, 6, 1, 3, 4],
    ],
    {
      top: [1, null, 1, null, 1, null],
      bottom: [1, 1, null, 1, 1, null],
      left: [1, 1, 1, null, 1, null],
      right: [null, 1, null, 1, null, 1],
    },
  ),
  buildCurated6x6(
    '6x6-spire',
    [
      [2, 3, 1, 4, 6, 5],
      [6, 4, 2, 1, 5, 3],
      [1, 5, 4, 3, 2, 6],
      [5, 6, 3, 2, 1, 4],
      [3, 2, 6, 5, 4, 1],
      [4, 1, 5, 6, 3, 2],
    ],
    {
      top: [null, 1, 1, 1, null, null],
      bottom: [1, 1, 1, null, 1, 1],
      left: [1, null, null, 1, null, null],
      right: [1, 1, null, null, 1, 1],
    },
  ),
  buildCurated6x6(
    '6x6-apex',
    [
      [2, 1, 6, 3, 5, 4],
      [5, 6, 4, 1, 3, 2],
      [6, 3, 5, 4, 2, 1],
      [4, 2, 1, 5, 6, 3],
      [3, 4, 2, 6, 1, 5],
      [1, 5, 3, 2, 4, 6],
    ],
    {
      top: [1, null, null, 1, 1, 1],
      bottom: [1, 1, 1, 1, null, 1],
      left: [1, 1, 1, null, null, null],
      right: [null, 1, 1, null, null, null],
    },
  ),
];

export function evaluateBoard(grid: number[][], clues: Clues): BoardEvaluation {
  const n = grid.length;
  const conflictCells = new Set<string>();
  let isComplete = true;

  // Row checks
  for (let r = 0; r < n; r++) {
    const seen = new Map<number, number[]>();
    for (let c = 0; c < n; c++) {
      const val = grid[r][c];
      if (val === 0) {
        isComplete = false;
      } else {
        const cols = seen.get(val) ?? [];
        cols.push(c);
        seen.set(val, cols);
      }
    }
    for (const cols of seen.values()) {
      if (cols.length > 1) {
        for (const c of cols) conflictCells.add(`${r},${c}`);
      }
    }
  }

  // Column checks
  for (let c = 0; c < n; c++) {
    const seen = new Map<number, number[]>();
    for (let r = 0; r < n; r++) {
      const val = grid[r][c];
      if (val !== 0) {
        const rows = seen.get(val) ?? [];
        rows.push(r);
        seen.set(val, rows);
      }
    }
    for (const rows of seen.values()) {
      if (rows.length > 1) {
        for (const r of rows) conflictCells.add(`${r},${c}`);
      }
    }
  }

  function evalLine(line: number[], clue: number | null): ClueStatus {
    if (clue === null) return 'empty';
    const hasZeros = line.includes(0);
    if (!hasZeros) {
      // Only check visibility if no duplicates in line
      const uniq = new Set(line);
      if (uniq.size !== n) return 'violated';
      return countVisibleTowers(line) === clue ? 'satisfied' : 'violated';
    }
    if (line.every((v) => v === 0)) return 'empty';
    if (!isLineClueFeasible(line, clue, n)) return 'violated';
    return 'partial';
  }

  const top: ClueStatus[] = [];
  const bottom: ClueStatus[] = [];
  const left: ClueStatus[] = [];
  const right: ClueStatus[] = [];

  for (let i = 0; i < n; i++) {
    const col = grid.map((row) => row[i]);
    top.push(evalLine(col, clues.top[i]));
    bottom.push(evalLine([...col].reverse(), clues.bottom[i]));

    const row = grid[i];
    left.push(evalLine(row, clues.left[i]));
    right.push(evalLine([...row].reverse(), clues.right[i]));
  }

  const hasViolatedClue =
    top.includes('violated') ||
    bottom.includes('violated') ||
    left.includes('violated') ||
    right.includes('violated');

  const isSolved = isComplete && conflictCells.size === 0 && !hasViolatedClue;

  return {
    isComplete,
    isSolved,
    conflictCells,
    clueStatuses: { top, bottom, left, right },
  };
}
