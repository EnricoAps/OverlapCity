import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EASY_TUTORIAL_4X4_PUZZLE,
  HARD_6X6_PUZZLES,
  computeCluesFromSolution,
  countSolutions,
  countVisibleTowers,
  evaluateBoard,
  generateLatinSquare,
  generatePuzzle,
} from './skyscrapers';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function assertValidLatinSquare(grid: number[][]) {
  const n = grid.length;
  for (let r = 0; r < n; r++) {
    const rowSet = new Set(grid[r]);
    assert.equal(rowSet.size, n, `Row ${r} has duplicates`);
    for (const v of grid[r]) {
      assert.ok(v >= 1 && v <= n, `Invalid value ${v}`);
    }
  }
  for (let c = 0; c < n; c++) {
    const colSet = new Set(grid.map((row) => row[c]));
    assert.equal(colSet.size, n, `Col ${c} has duplicates`);
  }
}

test('countVisibleTowers computes skycraper visibility accurately', () => {
  assert.equal(countVisibleTowers([1, 2, 3, 4]), 4);
  assert.equal(countVisibleTowers([4, 3, 2, 1]), 1);
  assert.equal(countVisibleTowers([2, 4, 1, 3]), 2);
  assert.equal(countVisibleTowers([3, 1, 4, 2]), 2);
});

test('generateLatinSquare produces valid 4x4 and 5x5 Latin squares', () => {
  const rng = createSeededRng(42);
  for (let i = 0; i < 10; i++) {
    assertValidLatinSquare(generateLatinSquare(4, rng));
    assertValidLatinSquare(generateLatinSquare(5, rng));
  }
});

test('generatePuzzle creates uniquely solvable 4x4 and 5x5 puzzles', () => {
  const rng = createSeededRng(2026);
  for (let i = 0; i < 5; i++) {
    const p4 = generatePuzzle(4, rng);
    assertValidLatinSquare(p4.solution);
    assert.equal(countSolutions(4, p4.clues, p4.givens, 2), 1);
    const eval4 = evaluateBoard(p4.solution, p4.clues);
    assert.equal(eval4.isSolved, true);

    const p5 = generatePuzzle(5, rng);
    assertValidLatinSquare(p5.solution);
    assert.equal(countSolutions(5, p5.clues, p5.givens, 2), 1);
    const eval5 = evaluateBoard(p5.solution, p5.clues);
    assert.equal(eval5.isSolved, true);
  }
});

test('HARD_6X6_PUZZLES are valid Latin squares with unique solutions', () => {
  assert.ok(HARD_6X6_PUZZLES.length >= 5);
  for (const puzzle of HARD_6X6_PUZZLES) {
    assert.equal(puzzle.size, 6);
    assertValidLatinSquare(puzzle.solution);
    const fullClues = computeCluesFromSolution(puzzle.solution);
    for (let i = 0; i < 6; i++) {
      if (puzzle.clues.top[i] !== null) {
        assert.equal(puzzle.clues.top[i], fullClues.top[i]);
      }
      if (puzzle.clues.bottom[i] !== null) {
        assert.equal(puzzle.clues.bottom[i], fullClues.bottom[i]);
      }
      if (puzzle.clues.left[i] !== null) {
        assert.equal(puzzle.clues.left[i], fullClues.left[i]);
      }
      if (puzzle.clues.right[i] !== null) {
        assert.equal(puzzle.clues.right[i], fullClues.right[i]);
      }
    }
    assert.equal(
      countSolutions(6, puzzle.clues, puzzle.givens, 2),
      1,
      `6x6 puzzle ${puzzle.id} must have unique solution`,
    );
    const eval6 = evaluateBoard(puzzle.solution, puzzle.clues);
    assert.equal(eval6.isSolved, true, `6x6 puzzle ${puzzle.id} solution failed evaluateBoard`);
  }
});

test('evaluateBoard detects duplicate conflicts and clue violations', () => {
  const rng = createSeededRng(7);
  const puzzle = generatePuzzle(4, rng);
  const broken = puzzle.solution.map((r) => [...r]);
  broken[0][0] = broken[0][1]; // duplicate in row 0
  const ev = evaluateBoard(broken, puzzle.clues);
  assert.equal(ev.isSolved, false);
  assert.ok(ev.conflictCells.has('0,0'));
  assert.ok(ev.conflictCells.has('0,1'));
});

test('EASY_TUTORIAL_4X4_PUZZLE is uniquely solvable and beginner-friendly', () => {
  assert.equal(EASY_TUTORIAL_4X4_PUZZLE.size, 4);
  assert.equal(EASY_TUTORIAL_4X4_PUZZLE.difficulty, 'easy');
  assertValidLatinSquare(EASY_TUTORIAL_4X4_PUZZLE.solution);
  assert.equal(
    countSolutions(4, EASY_TUTORIAL_4X4_PUZZLE.clues, EASY_TUTORIAL_4X4_PUZZLE.givens, 2),
    1,
  );
  const ev = evaluateBoard(EASY_TUTORIAL_4X4_PUZZLE.solution, EASY_TUTORIAL_4X4_PUZZLE.clues);
  assert.equal(ev.isSolved, true);
});
