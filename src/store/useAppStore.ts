import { create } from 'zustand';
import { User } from 'firebase/auth';
import {
  EASY_TUTORIAL_4X4_PUZZLE,
  GridSize,
  HARD_6X6_PUZZLES,
  Puzzle,
  cloneGrid,
  evaluateBoard,
  generatePuzzle,
} from '../game/skyscrapers';
import {
  FontFamilyOption,
  FontSizeOption,
  ThemeMode,
  UserPreferences,
  fetchOrCreateUserProfile,
  incrementCloudSolvedCount,
  markCloudTutorialSeen,
  syncCloudPreferences,
} from '../firebase/userProfileService';
import { soundEngine } from '../audio/soundEngine';
import i18n, { applyLanguageDirection } from '../i18n';

export const SEED_COLORS = [
  { name: 'Cobalt Blueprint', hex: '#2563eb' },
  { name: 'Emerald Atrium', hex: '#059669' },
  { name: 'Amber Terracotta', hex: '#d97706' },
  { name: 'Indigo Skyline', hex: '#4f46e5' },
  { name: 'Crimson Spire', hex: '#e11d48' },
  { name: 'Teal Glass', hex: '#0d9488' },
];

const LOCAL_STATS_KEY = 'skyscrapers_local_stats_v1';
const LOCAL_PREFS_KEY = 'skyscrapers_local_prefs_v1';
const LOCAL_TUTORIAL_KEY = 'skyscrapers_tutorial_seen_v1';

interface SolvedStats {
  solved4x4: number;
  solved5x5: number;
  solved6x6: number;
  totalSolved: number;
}

function loadLocalStats(): SolvedStats {
  try {
    const raw = window.localStorage.getItem(LOCAL_STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const s4 = Number(parsed.solved4x4 ?? 0);
      const s5 = Number(parsed.solved5x5 ?? 0);
      const s6 = Number(parsed.solved6x6 ?? 0);
      return { solved4x4: s4, solved5x5: s5, solved6x6: s6, totalSolved: s4 + s5 + s6 };
    }
  } catch {
    // ignore storage failures
  }
  return { solved4x4: 0, solved5x5: 0, solved6x6: 0, totalSolved: 0 };
}

function saveLocalStats(stats: SolvedStats) {
  try {
    window.localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

function loadLocalPrefs(): UserPreferences {
  const defaultLang = i18n.language || 'en';
  try {
    const raw = window.localStorage.getItem(LOCAL_PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        preferredLanguage: String(p.preferredLanguage ?? defaultLang),
        themeMode: p.themeMode ?? 'system',
        fontSize: p.fontSize ?? 'medium',
        fontFamily: p.fontFamily ?? 'Outfit',
        seedColor: p.seedColor ?? '#2563eb',
        soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
      };
    }
  } catch {
    // ignore
  }
  return {
    preferredLanguage: defaultLang,
    themeMode: 'system',
    fontSize: 'medium',
    fontFamily: 'Outfit',
    seedColor: '#2563eb',
    soundEnabled: true,
  };
}

function saveLocalPrefs(prefs: UserPreferences) {
  try {
    window.localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(prefs));
    window.localStorage.setItem('skyscrapers_lang', prefs.preferredLanguage);
  } catch {
    // ignore
  }
}

function createEmptyNotes(size: number): number[][][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => []),
  );
}

function cloneNotes(notes: number[][][]): number[][][] {
  return notes.map((row) => row.map((cell) => [...cell]));
}

function createPuzzleForSize(size: GridSize, idx6x6: number): { puzzle: Puzzle; nextIdx6x6: number } {
  if (size === 6) {
    const puzzle = HARD_6X6_PUZZLES[idx6x6 % HARD_6X6_PUZZLES.length];
    return {
      puzzle: {
        ...puzzle,
        givens: cloneGrid(puzzle.givens),
        solution: cloneGrid(puzzle.solution),
      },
      nextIdx6x6: (idx6x6 + 1) % HARD_6X6_PUZZLES.length,
    };
  }
  return {
    puzzle: generatePuzzle(size),
    nextIdx6x6: idx6x6,
  };
}

export interface AppState {
  authReady: boolean;
  user: User | null;
  isGuest: boolean;
  profileLoading: boolean;
  stats: SolvedStats;
  preferences: UserPreferences;
  tutorialOpen: boolean;

  // Game State
  gridSize: GridSize;
  curated6x6Index: number;
  puzzle: Puzzle;
  grid: number[][];
  notes: number[][][];
  notesMode: boolean;
  history: { grid: number[][]; notes: number[][][] }[];
  selectedCell: { r: number; c: number } | null;
  lastBuiltCell: { r: number; c: number; key: number } | null;
  demolishingCell: { r: number; c: number; prevHeight: number; key: number } | null;
  moves: number;
  elapsedSeconds: number;
  isSolved: boolean;

  // Auth & Profile Actions
  setAuthUser: (user: User | null) => Promise<void>;
  enterAsGuest: (skipTutorial?: boolean) => void;
  setGuestModeOut: () => void;

  // Preference Actions
  setLanguage: (code: string) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setFontSize: (size: FontSizeOption) => void;
  setFontFamily: (font: FontFamilyOption) => void;
  setSeedColor: (hex: string) => void;
  setSoundEnabled: (enabled: boolean) => void;

  // Tutorial Actions
  openTutorial: () => void;
  dismissTutorial: () => void;
  startEasyTutorialPuzzle: () => void;

  // Gameplay Actions
  startNewPuzzle: (size?: GridSize) => void;
  resetPuzzle: () => void;
  selectCell: (r: number, c: number) => void;
  toggleNotesMode: () => void;
  applyNumberInput: (r: number, c: number, num: number) => void;
  toggleNote: (r: number, c: number, num: number) => void;
  placeTower: (r: number, c: number, height: number) => void;
  demolishTower: (r: number, c: number) => void;
  undoMove: () => void;
  applyHint: () => void;
  tickTimer: () => void;
}

const initialPrefs = loadLocalPrefs();
const initialStats = loadLocalStats();
const initialPuzzleData = createPuzzleForSize(4, 0);
soundEngine.setEnabled(initialPrefs.soundEnabled);

export const useAppStore = create<AppState>((set, get) => ({
  authReady: false,
  user: null,
  isGuest: false,
  profileLoading: false,
  stats: initialStats,
  preferences: initialPrefs,
  tutorialOpen: false,

  gridSize: 4,
  curated6x6Index: initialPuzzleData.nextIdx6x6,
  puzzle: initialPuzzleData.puzzle,
  grid: cloneGrid(initialPuzzleData.puzzle.givens),
  notes: createEmptyNotes(4),
  notesMode: false,
  history: [],
  selectedCell: { r: 0, c: 0 },
  lastBuiltCell: null,
  demolishingCell: null,
  moves: 0,
  elapsedSeconds: 0,
  isSolved: false,

  setAuthUser: async (user) => {
    if (!user) {
      set({
        authReady: true,
        user: null,
        profileLoading: false,
      });
      return;
    }

    set({
      authReady: true,
      user,
      isGuest: false,
      profileLoading: true,
    });

    try {
      const { profile, isFirstLogin } = await fetchOrCreateUserProfile(user, get().preferences);
      const prefs: UserPreferences = {
        preferredLanguage: profile.preferredLanguage,
        themeMode: profile.themeMode,
        fontSize: profile.fontSize,
        fontFamily: profile.fontFamily,
        seedColor: profile.seedColor,
        soundEnabled: profile.soundEnabled,
      };
      soundEngine.setEnabled(prefs.soundEnabled);
      i18n.changeLanguage(prefs.preferredLanguage);
      applyLanguageDirection(prefs.preferredLanguage);
      saveLocalPrefs(prefs);

      set({
        profileLoading: false,
        stats: {
          solved4x4: profile.solved4x4,
          solved5x5: profile.solved5x5,
          solved6x6: profile.solved6x6,
          totalSolved: profile.totalSolved,
        },
        preferences: prefs,
        tutorialOpen: isFirstLogin,
      });
    } catch (err) {
      set({ profileLoading: false });
      throw err;
    }
  },

  enterAsGuest: (skipTutorial = false) => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(LOCAL_TUTORIAL_KEY) === '1';
    } catch {
      seen = false;
    }
    set({
      isGuest: true,
      stats: loadLocalStats(),
      tutorialOpen: !skipTutorial && !seen,
    });
  },

  setGuestModeOut: () => {
    set({ isGuest: false });
  },

  setLanguage: (code) => {
    const nextPrefs = { ...get().preferences, preferredLanguage: code };
    i18n.changeLanguage(code);
    applyLanguageDirection(code);
    saveLocalPrefs(nextPrefs);
    set({ preferences: nextPrefs });
    const uid = get().user?.uid;
    if (uid) {
      syncCloudPreferences(uid, nextPrefs).catch(console.error);
    }
  },

  setThemeMode: (themeMode) => {
    const nextPrefs = { ...get().preferences, themeMode };
    saveLocalPrefs(nextPrefs);
    set({ preferences: nextPrefs });
    const uid = get().user?.uid;
    if (uid) {
      syncCloudPreferences(uid, nextPrefs).catch(console.error);
    }
  },

  setFontSize: (fontSize) => {
    const nextPrefs = { ...get().preferences, fontSize };
    saveLocalPrefs(nextPrefs);
    set({ preferences: nextPrefs });
    const uid = get().user?.uid;
    if (uid) {
      syncCloudPreferences(uid, nextPrefs).catch(console.error);
    }
  },

  setFontFamily: (fontFamily) => {
    const nextPrefs = { ...get().preferences, fontFamily };
    saveLocalPrefs(nextPrefs);
    set({ preferences: nextPrefs });
    const uid = get().user?.uid;
    if (uid) {
      syncCloudPreferences(uid, nextPrefs).catch(console.error);
    }
  },

  setSeedColor: (seedColor) => {
    const nextPrefs = { ...get().preferences, seedColor };
    saveLocalPrefs(nextPrefs);
    set({ preferences: nextPrefs });
    const uid = get().user?.uid;
    if (uid) {
      syncCloudPreferences(uid, nextPrefs).catch(console.error);
    }
  },

  setSoundEnabled: (soundEnabled) => {
    soundEngine.setEnabled(soundEnabled);
    const nextPrefs = { ...get().preferences, soundEnabled };
    saveLocalPrefs(nextPrefs);
    set({ preferences: nextPrefs });
    const uid = get().user?.uid;
    if (uid) {
      syncCloudPreferences(uid, nextPrefs).catch(console.error);
    }
  },

  openTutorial: () => set({ tutorialOpen: true }),

  dismissTutorial: () => {
    set({ tutorialOpen: false });
    try {
      window.localStorage.setItem(LOCAL_TUTORIAL_KEY, '1');
    } catch {
      // ignore
    }
    const uid = get().user?.uid;
    if (uid) {
      markCloudTutorialSeen(uid).catch(console.error);
    }
  },

  startEasyTutorialPuzzle: () => {
    get().dismissTutorial();
    set({
      gridSize: 4,
      puzzle: {
        ...EASY_TUTORIAL_4X4_PUZZLE,
        givens: cloneGrid(EASY_TUTORIAL_4X4_PUZZLE.givens),
        solution: cloneGrid(EASY_TUTORIAL_4X4_PUZZLE.solution),
      },
      grid: cloneGrid(EASY_TUTORIAL_4X4_PUZZLE.givens),
      notes: createEmptyNotes(4),
      notesMode: false,
      history: [],
      selectedCell: { r: 0, c: 1 },
      lastBuiltCell: null,
      demolishingCell: null,
      moves: 0,
      elapsedSeconds: 0,
      isSolved: false,
    });
  },

  startNewPuzzle: (size) => {
    const targetSize = size ?? get().gridSize;
    const { puzzle, nextIdx6x6 } = createPuzzleForSize(targetSize, get().curated6x6Index);
    set({
      gridSize: targetSize,
      curated6x6Index: nextIdx6x6,
      puzzle,
      grid: cloneGrid(puzzle.givens),
      notes: createEmptyNotes(targetSize),
      history: [],
      selectedCell: { r: 0, c: 0 },
      lastBuiltCell: null,
      demolishingCell: null,
      moves: 0,
      elapsedSeconds: 0,
      isSolved: false,
    });
  },

  resetPuzzle: () => {
    const { puzzle } = get();
    soundEngine.playDemolishSound();
    set({
      grid: cloneGrid(puzzle.givens),
      notes: createEmptyNotes(puzzle.size),
      history: [],
      lastBuiltCell: null,
      demolishingCell: null,
      moves: 0,
      isSolved: false,
    });
  },

  selectCell: (r, c) => set({ selectedCell: { r, c } }),

  toggleNotesMode: () => set((s) => ({ notesMode: !s.notesMode })),

  applyNumberInput: (r, c, num) => {
    if (get().notesMode) {
      get().toggleNote(r, c, num);
    } else {
      get().placeTower(r, c, num);
    }
  },

  toggleNote: (r, c, num) => {
    const { puzzle, grid, notes, history, isSolved } = get();
    if (isSolved) return;
    if (puzzle.givens[r][c] !== 0) return;
    if (grid[r][c] !== 0) return;
    if (num < 1 || num > puzzle.size) return;

    const nextNotes = cloneNotes(notes);
    const cellNotes = nextNotes[r][c];
    const idx = cellNotes.indexOf(num);
    if (idx >= 0) {
      cellNotes.splice(idx, 1);
    } else {
      cellNotes.push(num);
      cellNotes.sort((a, b) => a - b);
    }

    set({
      notes: nextNotes,
      history: [
        ...history.slice(-39),
        { grid: cloneGrid(grid), notes: cloneNotes(notes) },
      ],
    });
  },

  placeTower: (r, c, height) => {
    const { puzzle, grid, notes, history, isSolved, moves, user, stats } = get();
    if (isSolved) return;
    if (puzzle.givens[r][c] !== 0) return;
    if (height < 1 || height > puzzle.size) return;

    const current = grid[r][c];
    if (current === height) {
      get().demolishTower(r, c);
      return;
    }

    const nextGrid = cloneGrid(grid);
    nextGrid[r][c] = height;
    const nextNotes = cloneNotes(notes);
    nextNotes[r][c] = [];

    const evaluation = evaluateBoard(nextGrid, puzzle.clues);
    soundEngine.playBuildSound(height, puzzle.size);

    const solvedNow = evaluation.isSolved;
    if (solvedNow) {
      soundEngine.playVictorySound();
    }

    const updatedStats: SolvedStats = solvedNow
      ? {
          solved4x4: stats.solved4x4 + (puzzle.size === 4 ? 1 : 0),
          solved5x5: stats.solved5x5 + (puzzle.size === 5 ? 1 : 0),
          solved6x6: stats.solved6x6 + (puzzle.size === 6 ? 1 : 0),
          totalSolved: stats.totalSolved + 1,
        }
      : stats;

    if (solvedNow) {
      saveLocalStats(updatedStats);
      if (user?.uid) {
        incrementCloudSolvedCount(user.uid, puzzle.size).catch(console.error);
      }
    }

    set({
      grid: nextGrid,
      notes: nextNotes,
      history: [
        ...history.slice(-39),
        { grid: cloneGrid(grid), notes: cloneNotes(notes) },
      ],
      lastBuiltCell: { r, c, key: Date.now() },
      demolishingCell: null,
      moves: moves + 1,
      isSolved: solvedNow,
      stats: updatedStats,
    });
  },

  demolishTower: (r, c) => {
    const { puzzle, grid, notes, history, isSolved, moves } = get();
    if (isSolved) return;
    if (puzzle.givens[r][c] !== 0) return;

    const prevHeight = grid[r][c];
    const hasNotes = notes[r][c].length > 0;
    if (prevHeight === 0 && !hasNotes) return;

    if (prevHeight === 0 && hasNotes) {
      const nextNotes = cloneNotes(notes);
      nextNotes[r][c] = [];
      soundEngine.playDemolishSound();
      set({
        notes: nextNotes,
        history: [
          ...history.slice(-39),
          { grid: cloneGrid(grid), notes: cloneNotes(notes) },
        ],
      });
      return;
    }

    const nextGrid = cloneGrid(grid);
    nextGrid[r][c] = 0;
    soundEngine.playDemolishSound();

    const key = Date.now();
    set({
      grid: nextGrid,
      history: [
        ...history.slice(-39),
        { grid: cloneGrid(grid), notes: cloneNotes(notes) },
      ],
      demolishingCell: { r, c, prevHeight, key },
      lastBuiltCell: null,
      moves: moves + 1,
    });

    setTimeout(() => {
      const cur = get().demolishingCell;
      if (cur && cur.key === key) {
        set({ demolishingCell: null });
      }
    }, 200);
  },

  undoMove: () => {
    const { history, isSolved } = get();
    if (isSolved || history.length === 0) return;
    const previous = history[history.length - 1];
    soundEngine.playDemolishSound();
    set({
      grid: previous.grid,
      notes: previous.notes,
      history: history.slice(0, -1),
      lastBuiltCell: null,
    });
  },

  applyHint: () => {
    const { puzzle, grid, selectedCell, isSolved } = get();
    if (isSolved) return;

    let target: { r: number; c: number } | null = null;
    if (
      selectedCell &&
      puzzle.givens[selectedCell.r][selectedCell.c] === 0 &&
      grid[selectedCell.r][selectedCell.c] !== puzzle.solution[selectedCell.r][selectedCell.c]
    ) {
      target = selectedCell;
    } else {
      for (let r = 0; r < puzzle.size && !target; r++) {
        for (let c = 0; c < puzzle.size; c++) {
          if (puzzle.givens[r][c] === 0 && grid[r][c] !== puzzle.solution[r][c]) {
            target = { r, c };
            break;
          }
        }
      }
    }

    if (target) {
      set({ selectedCell: target });
      get().placeTower(target.r, target.c, puzzle.solution[target.r][target.c]);
    }
  },

  tickTimer: () => {
    const { isSolved, tutorialOpen } = get();
    if (!isSolved && !tutorialOpen) {
      set((s) => ({ elapsedSeconds: s.elapsedSeconds + 1 }));
    }
  },
}));
