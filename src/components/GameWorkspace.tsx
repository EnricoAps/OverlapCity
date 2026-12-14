import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  User as UserIcon,
  SlidersHorizontal,
  HelpCircle,
  Undo2,
  RotateCcw,
  Lightbulb,
  Trash2,
  RefreshCw,
  Trophy,
  Pencil,
} from 'lucide-react';
import { GridSize } from '../game/skyscrapers';
import { useAppStore } from '../store/useAppStore';
import { SkyscrapersBoard } from './SkyscrapersBoard';

interface GameWorkspaceProps {
  onOpenSettings: () => void;
  onOpenAccount: () => void;
}

function formatTime(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GameWorkspace: React.FC<GameWorkspaceProps> = ({
  onOpenSettings,
  onOpenAccount,
}) => {
  const { t } = useTranslation();
  const gridSize = useAppStore((s) => s.gridSize);
  const puzzle = useAppStore((s) => s.puzzle);
  const grid = useAppStore((s) => s.grid);
  const notes = useAppStore((s) => s.notes);
  const notesMode = useAppStore((s) => s.notesMode);
  const history = useAppStore((s) => s.history);
  const selectedCell = useAppStore((s) => s.selectedCell);
  const moves = useAppStore((s) => s.moves);
  const elapsedSeconds = useAppStore((s) => s.elapsedSeconds);
  const isSolved = useAppStore((s) => s.isSolved);
  const stats = useAppStore((s) => s.stats);
  const user = useAppStore((s) => s.user);
  const profileLoading = useAppStore((s) => s.profileLoading);

  const startNewPuzzle = useAppStore((s) => s.startNewPuzzle);
  const resetPuzzle = useAppStore((s) => s.resetPuzzle);
  const applyNumberInput = useAppStore((s) => s.applyNumberInput);
  const toggleNotesMode = useAppStore((s) => s.toggleNotesMode);
  const demolishTower = useAppStore((s) => s.demolishTower);
  const undoMove = useAppStore((s) => s.undoMove);
  const applyHint = useAppStore((s) => s.applyHint);
  const openTutorial = useAppStore((s) => s.openTutorial);
  const tickTimer = useAppStore((s) => s.tickTimer);

  useEffect(() => {
    const id = window.setInterval(() => {
      tickTimer();
    }, 1000);
    return () => window.clearInterval(id);
  }, [tickTimer]);

  const sizes: { size: GridSize; label: string }[] = [
    { size: 4, label: t('board4x4') },
    { size: 5, label: t('board5x5') },
    { size: 6, label: t('board6x6') },
  ];

  const selectedValue =
    selectedCell && grid[selectedCell.r] ? grid[selectedCell.r][selectedCell.c] : 0;
  const selectedNotes =
    selectedCell && notes[selectedCell.r] ? notes[selectedCell.r][selectedCell.c] : [];
  const isSelectedGiven =
    selectedCell && puzzle.givens[selectedCell.r]
      ? puzzle.givens[selectedCell.r][selectedCell.c] !== 0
      : false;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Compact Game Shell Top Bar */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0" aria-hidden="true">
              <rect x="4" y="14" width="9" height="18" rx="2" fill="var(--seed-accent)" opacity="0.72" />
              <rect x="14" y="5" width="10" height="27" rx="2" fill="var(--seed-accent)" />
              <rect x="25" y="10" width="7" height="22" rx="2" fill="var(--seed-accent)" opacity="0.52" />
            </svg>
            <span className="font-bold text-base sm:text-lg tracking-tight truncate">
              {t('appName')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openTutorial}
              aria-label={t('help')}
              data-testid="help-btn"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap min-h-[40px]"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">{t('help')}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t('settings')}
              data-testid="settings-btn"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap min-h-[40px]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">{t('settings')}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label={t('account')}
              data-testid="account-btn"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-white text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap min-h-[40px]"
              style={{ backgroundColor: 'var(--seed-accent)' }}
            >
              <UserIcon className="w-4 h-4" />
              <span className="hidden sm:inline max-w-[120px] truncate">
                {user ? user.email?.split('@')[0] || t('account') : t('account')}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Arena */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-6 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-8 items-center lg:items-start">
        {/* Left/Center: Grid Mode Switch + 2.5D Skyscrapers Board */}
        <section className="w-full lg:col-span-7 flex flex-col items-center gap-3 sm:gap-4">
          {/* Size Segmented Control */}
          <div className="w-full max-w-[540px] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {sizes.map(({ size, label }) => {
                const active = gridSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    data-testid={`mode-${size}x${size}`}
                    onClick={() => startNewPuzzle(size)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[36px] ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {puzzle.difficulty === 'easy'
                ? t('easyPracticeLabel')
                : puzzle.size === 6
                  ? t('hard6x6Label')
                  : t('generatedLabel')}
              {' · '}
              {puzzle.id}
            </span>
          </div>

          <SkyscrapersBoard />

          <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 text-center">
            {t('controlsHint')}
          </p>
        </section>

        {/* Right/Bottom: Builder Keypad, Tools, and Cloud Progress */}
        <aside className="w-full max-w-[540px] lg:max-w-none lg:col-span-5 space-y-4">
          {/* Builder Keypad Dock */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                {selectedCell
                  ? `R${selectedCell.r + 1} · C${selectedCell.c + 1}`
                  : t('selectCellPrompt')}
              </span>
              {notesMode ? (
                <span className="font-semibold text-[var(--seed-accent)]">
                  {t('annotateActive')}
                </span>
              ) : isSelectedGiven ? (
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {t('givenTower')}
                </span>
              ) : null}
            </div>

            {/* Number Selection Buttons (1..N) */}
            <div
              className={`grid gap-2 ${
                gridSize === 4
                  ? 'grid-cols-4'
                  : gridSize === 5
                    ? 'grid-cols-5'
                    : 'grid-cols-6'
              }`}
              data-testid="number-keypad"
            >
              {Array.from({ length: gridSize }, (_, i) => i + 1).map((h) => {
                const isActiveTower = !notesMode && selectedValue === h;
                const isActiveNote = notesMode && selectedNotes.includes(h);
                const isActive = isActiveTower || isActiveNote;
                return (
                  <button
                    key={h}
                    type="button"
                    data-testid={`build-height-${h}`}
                    disabled={
                      !selectedCell ||
                      isSelectedGiven ||
                      isSolved ||
                      (notesMode && selectedValue > 0)
                    }
                    onClick={() =>
                      selectedCell && applyNumberInput(selectedCell.r, selectedCell.c, h)
                    }
                    aria-label={notesMode ? `Note ${h}` : `Build height ${h}`}
                    className={`min-h-[50px] rounded-xl border flex flex-col items-center justify-center gap-1 font-bold text-base tabular-nums transition-all disabled:opacity-45 ${
                      isActive
                        ? 'text-white border-transparent shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    style={
                      isActive ? { backgroundColor: 'var(--seed-accent)' } : undefined
                    }
                  >
                    <span>{h}</span>
                    {!notesMode ? (
                      <span
                        className={`h-1 rounded-full ${
                          isActive ? 'bg-white/85' : 'bg-[var(--seed-accent)]/60'
                        }`}
                        style={{ width: `${Math.round(10 + (h / gridSize) * 18)}px` }}
                      />
                    ) : (
                      <span
                        className={`text-[10px] leading-none font-medium ${
                          isActive ? 'text-white/90' : 'text-slate-400'
                        }`}
                      >
                        •
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Grouped Annotate & Demolish Buttons — visually separated from number buttons */}
            <div
              className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3"
              data-testid="annotate-demolish-group"
            >
              <button
                type="button"
                data-testid="annotate-mode-btn"
                aria-pressed={notesMode}
                disabled={isSolved}
                onClick={toggleNotesMode}
                className={`min-h-[46px] px-3 py-2 rounded-xl border inline-flex items-center justify-center gap-2 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-40 ${
                  notesMode
                    ? 'text-white border-transparent shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                style={
                  notesMode ? { backgroundColor: 'var(--seed-accent)' } : undefined
                }
              >
                <Pencil className="w-4 h-4" />
                <span>{t('annotate')}</span>
              </button>

              <button
                type="button"
                data-testid="erase-tower-btn"
                disabled={
                  !selectedCell ||
                  isSelectedGiven ||
                  (selectedValue === 0 && selectedNotes.length === 0) ||
                  isSolved
                }
                onClick={() => selectedCell && demolishTower(selectedCell.r, selectedCell.c)}
                aria-label={t('erase')}
                title={t('erase')}
                className="min-h-[46px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/60 inline-flex items-center justify-center gap-2 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-40"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t('erase')}</span>
              </button>
            </div>

            {/* Action Toolbar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <button
                type="button"
                onClick={undoMove}
                disabled={history.length === 0 || isSolved}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>{t('undo')}</span>
              </button>
              <button
                type="button"
                onClick={applyHint}
                disabled={isSolved}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{t('hint')}</span>
              </button>
              <button
                type="button"
                onClick={resetPuzzle}
                disabled={isSolved}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-45 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('resetBoard')}</span>
              </button>
              <button
                type="button"
                data-testid="new-puzzle-btn"
                onClick={() => startNewPuzzle()}
                className="min-h-[42px] px-3 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 whitespace-nowrap"
                style={{ backgroundColor: 'var(--seed-accent)' }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t('newPuzzle')}</span>
              </button>
            </div>
          </div>

          {/* Live Metrics & Cloud Stats Strip */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('timeElapsed')}
                </div>
                <div className="text-xl font-bold tabular-nums mt-0.5">
                  {formatTime(elapsedSeconds)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('movesCount')}
                </div>
                <div className="text-xl font-bold tabular-nums mt-0.5">{moves}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('totalSolved')}
                </div>
                <div
                  className="text-xl font-bold tabular-nums mt-0.5"
                  data-testid="total-solved-count"
                >
                  {profileLoading ? '...' : stats.totalSolved}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Victory Modal */}
      {isSolved && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/65"
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center shadow-xl space-y-5">
            <div
              className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--seed-accent)' }}
            >
              <Trophy className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2 id="victory-title" className="text-2xl font-bold">
                {t('victoryTitle')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t('victoryDesc')}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('timeElapsed')}
                </div>
                <div className="text-lg font-bold tabular-nums">
                  {formatTime(elapsedSeconds)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('movesCount')}
                </div>
                <div className="text-lg font-bold tabular-nums">{moves}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('totalSolved')}
                </div>
                <div className="text-lg font-bold tabular-nums">{stats.totalSolved}</div>
              </div>
            </div>

            <button
              type="button"
              data-start="true"
              onClick={() => startNewPuzzle()}
              className="w-full py-3 px-5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--seed-accent)' }}
            >
              {t('playNext')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
