import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Eye, Layers, Hammer } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export const TutorialModal: React.FC = () => {
  const { t } = useTranslation();
  const tutorialOpen = useAppStore((s) => s.tutorialOpen);
  const dismissTutorial = useAppStore((s) => s.dismissTutorial);
  const startEasyTutorialPuzzle = useAppStore((s) => s.startEasyTutorialPuzzle);

  if (!tutorialOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 id="tutorial-title" className="text-lg font-bold">
              {t('tutorialTitle')}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('tutorialSubtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={dismissTutorial}
            aria-label={t('close')}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Mini Sightline Visual Diagram */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
            <div className="flex items-end justify-center gap-3 h-24">
              <div className="flex flex-col items-center justify-center pr-2">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm text-white bg-[var(--seed-accent)]">
                  2
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  <Eye className="w-3.5 h-3.5 inline" />
                </span>
              </div>
              {[
                { h: 2, visible: true, px: 'h-9' },
                { h: 4, visible: true, px: 'h-16' },
                { h: 1, visible: false, px: 'h-5' },
                { h: 3, visible: false, px: 'h-12' },
              ].map((bar, i) => (
                <div key={i} className="flex flex-col items-center">
                  <div
                    className={`w-9 ${bar.px} rounded-t-md flex items-center justify-center font-bold text-xs tabular-nums transition-all ${
                      bar.visible
                        ? 'bg-[var(--seed-accent)] text-white shadow-sm'
                        : 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300 opacity-60'
                    }`}
                  >
                    {bar.h}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[var(--seed-accent)] shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{t('rule1Title')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t('rule1Desc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[var(--seed-accent)] shrink-0">
                <Eye className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{t('rule2Title')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t('rule2Desc')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[var(--seed-accent)] shrink-0">
                <Hammer className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">{t('rule3Title')}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t('rule3Desc')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            onClick={dismissTutorial}
            data-testid="tutorial-dismiss"
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t('skipEasyLevel')}
          </button>
          <button
            type="button"
            onClick={startEasyTutorialPuzzle}
            data-testid="tutorial-start-easy"
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{ backgroundColor: 'var(--seed-accent)' }}
          >
            {t('playEasyLevel')}
          </button>
        </div>
      </div>
    </div>
  );
};
