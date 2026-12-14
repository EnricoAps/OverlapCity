import React, { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase/config';
import { useAppStore } from './store/useAppStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { GameWorkspace } from './components/GameWorkspace';
import { TutorialModal } from './components/TutorialModal';
import { SettingsModal } from './components/SettingsModal';
import { AccountModal } from './components/AccountModal';
import './i18n';

function hexToSoftRgba(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 37;
  const g = parseInt(clean.slice(2, 4), 16) || 99;
  const b = parseInt(clean.slice(4, 6), 16) || 235;
  return `rgba(${r}, ${g}, ${b}, 0.14)`;
}

const AppShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const user = useAppStore((s) => s.user);
  const isGuest = useAppStore((s) => s.isGuest);
  const isSolved = useAppStore((s) => s.isSolved);
  const preferences = useAppStore((s) => s.preferences);
  const setAuthUser = useAppStore((s) => s.setAuthUser);
  const enterAsGuest = useAppStore((s) => s.enterAsGuest);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setAuthUser(firebaseUser).catch((err) => {
        console.error(err);
      });
    });
    return unsub;
  }, [setAuthUser]);

  // ?autostart=1 support for direct entry into gameplay
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('autostart') === '1') {
      enterAsGuest(true);
      if (location.pathname !== '/play') {
        navigate('/play', { replace: true });
      }
    }
  }, [location.search, location.pathname, enterAsGuest, navigate]);

  // Apply dynamic theme (Light / Dark / Device), seed color, font family, font scale
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        preferences.themeMode === 'dark' ||
        (preferences.themeMode === 'system' && media.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);

    root.style.setProperty('--seed-accent', preferences.seedColor);
    root.style.setProperty('--seed-accent-soft', hexToSoftRgba(preferences.seedColor));
    root.style.setProperty(
      '--app-font-family',
      `'${preferences.fontFamily}', system-ui, -apple-system, sans-serif`,
    );

    const scaleMap = {
      small: '0.9',
      medium: '1',
      large: '1.1',
      xlarge: '1.22',
    };
    root.style.setProperty('--app-font-scale', scaleMap[preferences.fontSize] ?? '1');

    return () => media.removeEventListener('change', applyTheme);
  }, [preferences]);

  // Sync document.body.dataset.state
  useEffect(() => {
    if (location.pathname === '/login') {
      document.body.dataset.state = 'title';
    } else if (isSolved) {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [location.pathname, isSolved]);

  const canAccessPlay = Boolean(user || isGuest);

  return (
    <>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/play" replace />
            ) : (
              <LoginScreen onOpenSettings={() => setSettingsOpen(true)} />
            )
          }
        />
        <Route
          path="/play"
          element={
            canAccessPlay ? (
              <GameWorkspace
                onOpenSettings={() => setSettingsOpen(true)}
                onOpenAccount={() => setAccountOpen(true)}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={canAccessPlay ? '/play' : '/login'} replace />}
        />
      </Routes>

      <TutorialModal />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
