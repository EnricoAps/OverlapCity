import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Monitor, Sun, Moon, Volume2, VolumeX } from 'lucide-react';
import { SEED_COLORS, useAppStore } from '../store/useAppStore';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import {
  FontFamilyOption,
  FontSizeOption,
  ThemeMode,
} from '../firebase/userProfileService';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const preferences = useAppStore((s) => s.preferences);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const setFontSize = useAppStore((s) => s.setFontSize);
  const setFontFamily = useAppStore((s) => s.setFontFamily);
  const setSeedColor = useAppStore((s) => s.setSeedColor);
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled);
  const setLanguage = useAppStore((s) => s.setLanguage);

  if (!open) return null;

  const themes: { id: ThemeMode; label: string; Icon: typeof Monitor }[] = [
    { id: 'system', label: t('themeSystem'), Icon: Monitor },
    { id: 'light', label: t('themeLight'), Icon: Sun },
    { id: 'dark', label: t('themeDark'), Icon: Moon },
  ];

  const fontSizes: { id: FontSizeOption; label: string }[] = [
    { id: 'small', label: t('fontSmall') },
    { id: 'medium', label: t('fontMedium') },
    { id: 'large', label: t('fontLarge') },
    { id: 'xlarge', label: t('fontXLarge') },
  ];

  const fontFamilies: { id: FontFamilyOption; label: string }[] = [
    { id: 'Outfit', label: 'Outfit' },
    { id: 'Plus Jakarta Sans', label: 'Plus Jakarta' },
    { id: 'Fraunces', label: 'Fraunces Serif' },
    { id: 'JetBrains Mono', label: 'JetBrains Mono' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="settings-title" className="text-lg font-bold">
            {t('settings')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Theme Mode */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {t('themeLabel')}
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {themes.map(({ id, label, Icon }) => {
                const active = preferences.themeMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setThemeMode(id)}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Seed Color */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {t('seedColorLabel')}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {SEED_COLORS.map((c) => {
                const active = preferences.seedColor.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setSeedColor(c.hex)}
                    aria-label={c.name}
                    title={c.name}
                    className={`h-10 rounded-xl border-2 transition-transform flex items-center justify-center ${
                      active
                        ? 'border-slate-900 dark:border-white scale-105'
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {active && <span className="w-2.5 h-2.5 rounded-full bg-white shadow" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {t('fontSizeLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
              {fontSizes.map((f) => {
                const active = preferences.fontSize === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontSize(f.id)}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Family */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              {t('fontFamilyLabel')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {fontFamilies.map((f) => {
                const active = preferences.fontFamily === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFontFamily(f.id)}
                    style={{ fontFamily: `'${f.id}', sans-serif` }}
                    className={`py-2.5 px-3 rounded-xl border text-sm font-medium text-left transition-colors ${
                      active
                        ? 'border-[var(--seed-accent)] bg-[var(--seed-accent-soft)] text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Toggle */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="text-sm font-semibold">{t('soundLabel')}</span>
            <button
              type="button"
              onClick={() => setSoundEnabled(!preferences.soundEnabled)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
            >
              {preferences.soundEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-[var(--seed-accent)]" />
                  <span>{t('soundOn')}</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4 text-slate-400" />
                  <span>{t('soundOff')}</span>
                </>
              )}
            </button>
          </div>

          {/* Language Selector */}
          <div>
            <label htmlFor="settings-language-select" className="block text-sm font-semibold mb-2">
              {t('selectLanguage')}
            </label>
            <select
              id="settings-language-select"
              value={preferences.preferredLanguage}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.flag} {lang.nativeName} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-sm font-semibold text-white whitespace-nowrap"
            style={{ backgroundColor: 'var(--seed-accent)' }}
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
