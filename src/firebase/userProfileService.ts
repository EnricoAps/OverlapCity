import {
  doc,
  getDoc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { OperationType, db, handleFirestoreError } from './config';

export type ThemeMode = 'system' | 'light' | 'dark';
export type FontSizeOption = 'small' | 'medium' | 'large' | 'xlarge';
export type FontFamilyOption =
  | 'Outfit'
  | 'Plus Jakarta Sans'
  | 'Fraunces'
  | 'JetBrains Mono';

export interface UserPreferences {
  preferredLanguage: string;
  themeMode: ThemeMode;
  fontSize: FontSizeOption;
  fontFamily: FontFamilyOption;
  seedColor: string;
  soundEnabled: boolean;
}

export interface UserProfileData extends UserPreferences {
  uid: string;
  email: string;
  displayName: string;
  solved4x4: number;
  solved5x5: number;
  solved6x6: number;
  totalSolved: number;
  tutorialSeen: boolean;
}

const VALID_THEMES: ThemeMode[] = ['system', 'light', 'dark'];
const VALID_SIZES: FontSizeOption[] = ['small', 'medium', 'large', 'xlarge'];
const VALID_FONTS: FontFamilyOption[] = [
  'Outfit',
  'Plus Jakarta Sans',
  'Fraunces',
  'JetBrains Mono',
];

function sanitizePreferences(prefs: UserPreferences): UserPreferences {
  const seed = /^#[0-9a-fA-F]{6}$/.test(prefs.seedColor) ? prefs.seedColor : '#2563eb';
  return {
    preferredLanguage: prefs.preferredLanguage.slice(0, 16) || 'en',
    themeMode: VALID_THEMES.includes(prefs.themeMode) ? prefs.themeMode : 'system',
    fontSize: VALID_SIZES.includes(prefs.fontSize) ? prefs.fontSize : 'medium',
    fontFamily: VALID_FONTS.includes(prefs.fontFamily) ? prefs.fontFamily : 'Outfit',
    seedColor: seed,
    soundEnabled: Boolean(prefs.soundEnabled),
  };
}

export async function fetchOrCreateUserProfile(
  user: User,
  defaults: UserPreferences,
): Promise<{ profile: UserProfileData; isFirstLogin: boolean }> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const raw = snap.data();
      const profile: UserProfileData = {
        uid: String(raw.uid ?? user.uid),
        email: String(raw.email ?? user.email ?? ''),
        displayName: String(raw.displayName ?? user.displayName ?? ''),
        solved4x4: Number(raw.solved4x4 ?? 0),
        solved5x5: Number(raw.solved5x5 ?? 0),
        solved6x6: Number(raw.solved6x6 ?? 0),
        totalSolved: Number(raw.totalSolved ?? 0),
        tutorialSeen: Boolean(raw.tutorialSeen ?? false),
        preferredLanguage: String(raw.preferredLanguage ?? defaults.preferredLanguage),
        themeMode: VALID_THEMES.includes(raw.themeMode) ? raw.themeMode : defaults.themeMode,
        fontSize: VALID_SIZES.includes(raw.fontSize) ? raw.fontSize : defaults.fontSize,
        fontFamily: VALID_FONTS.includes(raw.fontFamily) ? raw.fontFamily : defaults.fontFamily,
        seedColor: /^#[0-9a-fA-F]{6}$/.test(String(raw.seedColor))
          ? String(raw.seedColor)
          : defaults.seedColor,
        soundEnabled:
          typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : defaults.soundEnabled,
      };
      return { profile, isFirstLogin: !profile.tutorialSeen };
    }

    const safePrefs = sanitizePreferences(defaults);
    const email = (user.email ?? '').slice(0, 256);
    const displayName = (user.displayName ?? email.split('@')[0] ?? 'Architect').slice(0, 120);

    const newProfile = {
      uid: user.uid,
      email,
      displayName,
      solved4x4: 0,
      solved5x5: 0,
      solved6x6: 0,
      totalSolved: 0,
      tutorialSeen: false,
      ...safePrefs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(ref, newProfile);
    } catch (writeErr) {
      handleFirestoreError(writeErr, OperationType.CREATE, path);
    }

    return {
      profile: {
        uid: user.uid,
        email,
        displayName,
        solved4x4: 0,
        solved5x5: 0,
        solved6x6: 0,
        totalSolved: 0,
        tutorialSeen: false,
        ...safePrefs,
      },
      isFirstLogin: true,
    };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('{')) throw err;
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function incrementCloudSolvedCount(
  uid: string,
  size: 4 | 5 | 6,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const field = size === 4 ? 'solved4x4' : size === 5 ? 'solved5x5' : 'solved6x6';
  try {
    await updateDoc(ref, {
      [field]: increment(1),
      totalSolved: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function markCloudTutorialSeen(uid: string): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      tutorialSeen: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function syncCloudPreferences(
  uid: string,
  prefs: UserPreferences,
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const safe = sanitizePreferences(prefs);
  try {
    await updateDoc(ref, {
      ...safe,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
