import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ClueStatus, evaluateBoard } from '../game/skyscrapers';
import { useAppStore } from '../store/useAppStore';
import { Tower3DBlock } from './Tower3DBlock';

function getClueClasses(status: ClueStatus, value: number | null): string {
  if (value === null) {
    return 'text-transparent select-none';
  }
  switch (status) {
    case 'satisfied':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35';
    case 'violated':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/45';
    case 'partial':
      return 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border-slate-300/80 dark:border-slate-700';
    default:
      return 'bg-slate-100/70 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/70';
  }
}

export const SkyscrapersBoard: React.FC = () => {
  const { t } = useTranslation();
  const puzzle = useAppStore((s) => s.puzzle);
  const grid = useAppStore((s) => s.grid);
  const notes = useAppStore((s) => s.notes);
  const selectedCell = useAppStore((s) => s.selectedCell);
  const lastBuiltCell = useAppStore((s) => s.lastBuiltCell);
  const demolishingCell = useAppStore((s) => s.demolishingCell);
  const tutorialOpen = useAppStore((s) => s.tutorialOpen);
  const selectCell = useAppStore((s) => s.selectCell);
  const applyNumberInput = useAppStore((s) => s.applyNumberInput);
  const toggleNotesMode = useAppStore((s) => s.toggleNotesMode);
  const demolishTower = useAppStore((s) => s.demolishTower);

  const n = puzzle.size;
  const evaluation = evaluateBoard(grid, puzzle.clues);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (tutorialOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const cur = selectedCell ?? { r: 0, c: 0 };
      if (e.key >= '1' && e.key <= String(n)) {
        e.preventDefault();
        applyNumberInput(cur.r, cur.c, Number(e.key));
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        toggleNotesMode();
      } else if (e.key === '0' || e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        demolishTower(cur.r, cur.c);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectCell((cur.r - 1 + n) % n, cur.c);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectCell((cur.r + 1) % n, cur.c);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        selectCell(cur.r, (cur.c - 1 + n) % n);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        selectCell(cur.r, (cur.c + 1) % n);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [n, selectedCell, tutorialOpen, applyNumberInput, toggleNotesMode, demolishTower, selectCell]);

  const totalTracks = n + 2;
  const boardMaxWidth =
    n === 4 ? 'max-w-[440px]' : n === 5 ? 'max-w-[490px]' : 'max-w-[540px]';

  return (
    <div
      className={`w-full ${boardMaxWidth} mx-auto select-none`}
      data-testid="skyscrapers-board"
      data-grid-size={n}
    >
      <div
        className="grid gap-1.5 sm:gap-2 p-2.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 shadow-sm"
        style={{
          gridTemplateColumns: `minmax(28px, 0.65fr) repeat(${n}, minmax(0, 1fr)) minmax(28px, 0.65fr)`,
          gridTemplateRows: `minmax(28px, 0.65fr) repeat(${n}, minmax(0, 1fr)) minmax(28px, 0.65fr)`,
        }}
      >
        {Array.from({ length: totalTracks * totalTracks }).map((_, idx) => {
          const row = Math.floor(idx / totalTracks);
          const col = idx % totalTracks;

          // 4 corner cells
          const isCorner =
            (row === 0 || row === totalTracks - 1) &&
            (col === 0 || col === totalTracks - 1);
          if (isCorner) {
            return <div key={idx} aria-hidden="true" />;
          }

          // Top clues
          if (row === 0) {
            const c = col - 1;
            const clueVal = puzzle.clues.top[c];
            const status = evaluation.clueStatuses.top[c];
            return (
              <div
                key={idx}
                className={`flex items-center justify-center rounded-lg border text-xs sm:text-sm font-bold tabular-nums transition-colors ${getClueClasses(
                  status,
                  clueVal,
                )}`}
                aria-label={clueVal !== null ? `Top clue ${clueVal}` : undefined}
              >
                {clueVal ?? ''}
              </div>
            );
          }

          // Bottom clues
          if (row === totalTracks - 1) {
            const c = col - 1;
            const clueVal = puzzle.clues.bottom[c];
            const status = evaluation.clueStatuses.bottom[c];
            return (
              <div
                key={idx}
                className={`flex items-center justify-center rounded-lg border text-xs sm:text-sm font-bold tabular-nums transition-colors ${getClueClasses(
                  status,
                  clueVal,
                )}`}
                aria-label={clueVal !== null ? `Bottom clue ${clueVal}` : undefined}
              >
                {clueVal ?? ''}
              </div>
            );
          }

          // Left clues
          if (col === 0) {
            const r = row - 1;
            const clueVal = puzzle.clues.left[r];
            const status = evaluation.clueStatuses.left[r];
            return (
              <div
                key={idx}
                className={`flex items-center justify-center rounded-lg border text-xs sm:text-sm font-bold tabular-nums transition-colors ${getClueClasses(
                  status,
                  clueVal,
                )}`}
                aria-label={clueVal !== null ? `Left clue ${clueVal}` : undefined}
              >
                {clueVal ?? ''}
              </div>
            );
          }

          // Right clues
          if (col === totalTracks - 1) {
            const r = row - 1;
            const clueVal = puzzle.clues.right[r];
            const status = evaluation.clueStatuses.right[r];
            return (
              <div
                key={idx}
                className={`flex items-center justify-center rounded-lg border text-xs sm:text-sm font-bold tabular-nums transition-colors ${getClueClasses(
                  status,
                  clueVal,
                )}`}
                aria-label={clueVal !== null ? `Right clue ${clueVal}` : undefined}
              >
                {clueVal ?? ''}
              </div>
            );
          }

          // Interactive Grid Cell
          const r = row - 1;
          const c = col - 1;
          const val = grid[r][c];
          const isGiven = puzzle.givens[r][c] !== 0;
          const isSelected = selectedCell?.r === r && selectedCell?.c === c;
          const hasConflict = evaluation.conflictCells.has(`${r},${c}`);
          const isJustBuilt = lastBuiltCell?.r === r && lastBuiltCell?.c === c;
          const demolishingHeight =
            demolishingCell && demolishingCell.r === r && demolishingCell.c === c
              ? demolishingCell.prevHeight
              : null;

          return (
            <button
              key={idx}
              type="button"
              data-testid={`cell-${r}-${c}`}
              onClick={() => selectCell(r, c)}
              onContextMenu={(e) => {
                e.preventDefault();
                selectCell(r, c);
                demolishTower(r, c);
              }}
              aria-label={`Row ${r + 1} Column ${c + 1}${
                val > 0 ? `, height ${val}${isGiven ? ` (${t('givenTower')})` : ''}` : ', empty'
              }`}
              className={`relative aspect-square min-h-[40px] rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--seed-accent)] ${
                isSelected
                  ? 'border-2 border-[var(--seed-accent)] bg-slate-100/90 dark:bg-slate-800/90 shadow-inner'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <Tower3DBlock
                height={val}
                maxHeight={n}
                notes={notes[r]?.[c] ?? []}
                isGiven={isGiven}
                isSelected={isSelected}
                hasConflict={hasConflict}
                isJustBuilt={isJustBuilt}
                demolishingHeight={demolishingHeight}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
