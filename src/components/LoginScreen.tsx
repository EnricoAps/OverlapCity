import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { SlidersHorizontal, HelpCircle, ChevronDown } from 'lucide-react';
import { auth, googleProvider } from '../firebase/config';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { SkyscraperConstructionArt } from './SkyscraperConstructionArt';

interface LoginScreenProps {
  onOpenSettings: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onOpenSettings }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const preferredLanguage = useAppStore((s) => s.preferences.preferredLanguage);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const enterAsGuest = useAppStore((s) => s.enterAsGuest);
  const openTutorial = useAppStore((s) => s.openTutorial);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'signin' | 'create'>('signin');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);

  const currentLang =
    SUPPORTED_LANGUAGES.find((l) => l.code === preferredLanguage) ?? SUPPORTED_LANGUAGES[0];

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || password.length < 6) {
      setErrorMsg(t('authErrorInvalid'));
      return;
    }

    setBusy(true);
    try {
      if (mode === 'create') {
        await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      } else {
        try {
          await signInWithEmailAndPassword(auth, trimmedEmail, password);
        } catch (err: unknown) {
          const code = (err as { code?: string })?.code ?? '';
          if (code === 'auth/user-not-found') {
            await createUserWithEmailAndPassword(auth, trimmedEmail, password);
          } else {
            throw err;
          }
        }
      }
      navigate('/play');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/operation-not-allowed') {
        setErrorMsg(t('authErrorEmailDisabled'));
      } else if (code === 'auth/weak-password') {
        setErrorMsg(t('authErrorWeakPassword'));
      } else {
        setErrorMsg(t('authErrorGeneric'));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      navigate('/play');
    } catch {
      setErrorMsg(t('authErrorGeneric'));
    } finally {
      setBusy(false);
    }
  };

  const handleGuestEntry = () => {
    enterAsGuest(false);
    navigate('/play');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Compact Top Utility Row */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <svg
            viewBox="0 0 36 36"
            className="w-8 h-8 shrink-0"
            aria-hidden="true"
          >
            <rect
              x="4"
              y="13"
              width="10"
              height="19"
              rx="2"
              fill="var(--seed-accent)"
              opacity="0.62"
            />
            <rect
              x="11"
              y="5"
              width="12"
              height="27"
              rx="2"
              fill="var(--seed-accent)"
            />
            <rect
              x="21"
              y="10"
              width="11"
              height="22"
              rx="2"
              fill="var(--seed-accent)"
              opacity="0.78"
            />
          </svg>
          <span className="text-lg font-bold tracking-tight">{t('appName')}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openTutorial}
            aria-label={t('help')}
            title={t('help')}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t('help')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t('settings')}
            title={t('settings')}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t('settings')}</span>
          </button>
        </div>
      </header>

      {/* Main Two-Column Architectural Gateway */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Hero Headline + Stylized Skyscraper Under Construction + Collapsible Language Selector */}
        <section className="lg:col-span-7 space-y-6">
          <div className="space-y-2.5">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-balance">
              {t('appName')}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              {t('tagline')}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t('authorLabel')}{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Enrico Augusto Pagani da Silva
              </span>
            </p>
          </div>

          {/* Stylized Skyscraper Under Construction Showcase */}
          <SkyscraperConstructionArt />

          {/* Collapsible Language Selector (only current language visible until clicked) */}
          <div className="relative">
            <button
              type="button"
              data-testid="language-toggle-btn"
              aria-expanded={langOpen}
              aria-haspopup="listbox"
              onClick={() => setLangOpen((open) => !open)}
              className="inline-flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 shadow-sm text-sm font-medium transition-colors min-h-[44px]"
            >
              <span className="flex items-center gap-2">
                <span className="text-lg leading-none" aria-hidden="true">
                  {currentLang.flag}
                </span>
                <span>{currentLang.nativeName}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform duration-150 ${
                  langOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langOpen && (
              <div
                className="mt-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-md"
                data-testid="language-flag-grid"
                role="listbox"
                aria-label={t('selectLanguage')}
              >
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const active = preferredLanguage === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        data-testid={`lang-${lang.code}`}
                        title={`${lang.nativeName} (${lang.name})`}
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangOpen(false);
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-left text-xs font-medium transition-colors min-h-[38px] ${
                          active
                            ? 'border-[var(--seed-accent)] bg-[var(--seed-accent-soft)] text-slate-900 dark:text-white'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="text-base leading-none shrink-0" aria-hidden="true">
                          {lang.flag}
                        </span>
                        <span className="truncate">{lang.nativeName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Unified Email/Password + Google + Guest Card */}
        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-xl font-bold">{t('continueWithEmail')}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t('createAccountHint')}
              </p>
            </div>

            {/* Unified Email & Password Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t('signInAction')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('create');
                  setErrorMsg(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'create'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t('createAccountAction')}
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold mb-1.5">
                  {t('emailLabel')}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('emailPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:border-[var(--seed-accent)]"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold mb-1.5">
                  {t('passwordLabel')}
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete={mode === 'create' ? 'new-password' : 'current-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('passwordPlaceholder')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:border-[var(--seed-accent)]"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300 leading-relaxed"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                style={{ backgroundColor: 'var(--seed-accent)' }}
              >
                {mode === 'create' ? t('createAccountAction') : t('signInAction')}
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-xs text-slate-400">{t('orDivider')}</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{t('continueWithGoogle')}</span>
            </button>

            <button
              type="button"
              data-start="true"
              data-testid="guest-enter-btn"
              onClick={handleGuestEntry}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors"
            >
              {t('playAsGuest')}
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
