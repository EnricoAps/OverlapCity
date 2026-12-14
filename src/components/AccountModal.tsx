import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { X, LogOut, LogIn, Cloud, HardDrive } from 'lucide-react';
import { auth, db } from '../firebase/config';
import { useAppStore } from '../store/useAppStore';

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAppStore((s) => s.user);
  const stats = useAppStore((s) => s.stats);
  const setGuestModeOut = useAppStore((s) => s.setGuestModeOut);

  const [cloudVerified, setCloudVerified] = useState<{
    loading: boolean;
    total: number;
    s4: number;
    s5: number;
    s6: number;
  }>({
    loading: false,
    total: stats.totalSolved,
    s4: stats.solved4x4,
    s5: stats.solved5x5,
    s6: stats.solved6x6,
  });

  // Live Firestore Future/Promise read when Account modal opens for an authenticated user
  useEffect(() => {
    if (!open || !user?.uid) return;
    let cancelled = false;
    setCloudVerified((prev) => ({ ...prev, loading: true }));
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        if (cancelled) return;
        if (snap.exists()) {
          const data = snap.data();
          setCloudVerified({
            loading: false,
            total: Number(data.totalSolved ?? stats.totalSolved),
            s4: Number(data.solved4x4 ?? stats.solved4x4),
            s5: Number(data.solved5x5 ?? stats.solved5x5),
            s6: Number(data.solved6x6 ?? stats.solved6x6),
          });
        } else {
          setCloudVerified({
            loading: false,
            total: stats.totalSolved,
            s4: stats.solved4x4,
            s5: stats.solved5x5,
            s6: stats.solved6x6,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCloudVerified({
            loading: false,
            total: stats.totalSolved,
            s4: stats.solved4x4,
            s5: stats.solved5x5,
            s6: stats.solved6x6,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, user?.uid, stats.totalSolved, stats.solved4x4, stats.solved5x5, stats.solved6x6]);

  if (!open) return null;

  const handleLogout = async () => {
    if (user) {
      await signOut(auth);
    }
    setGuestModeOut();
    onClose();
    navigate('/login');
  };

  const handleGoSignIn = () => {
    onClose();
    navigate('/login');
  };

  const displayStats = user ? cloudVerified : {
    loading: false,
    total: stats.totalSolved,
    s4: stats.solved4x4,
    s5: stats.solved5x5,
    s6: stats.solved6x6,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 id="account-title" className="text-lg font-bold">
            {t('account')}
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

        <div className="p-6 space-y-5">
          {/* Identity Summary */}
          <div className="flex items-center gap-3.5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0"
              style={{ backgroundColor: 'var(--seed-accent)' }}
            >
              {(user?.email?.[0] ?? 'G').toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user ? t('signedInAs') : t('guestAccount')}
              </p>
              <p className="text-sm font-semibold truncate">
                {user ? user.email || user.displayName : 'Guest'}
              </p>
            </div>
          </div>

          {/* Solved Stats */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
              {user ? <Cloud className="w-4 h-4" /> : <HardDrive className="w-4 h-4" />}
              <span>{user ? t('cloudStatsTitle') : t('localStatsTitle')}</span>
            </div>

            {displayStats.loading ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                {t('loadingCloud')}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t('totalSolved')}
                  </div>
                  <div className="text-2xl font-bold tabular-nums mt-0.5">
                    {displayStats.total}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t('solved4x4')}
                  </div>
                  <div className="text-2xl font-bold tabular-nums mt-0.5">
                    {displayStats.s4}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t('solved5x5')}
                  </div>
                  <div className="text-2xl font-bold tabular-nums mt-0.5">
                    {displayStats.s5}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {t('solved6x6')}
                  </div>
                  <div className="text-2xl font-bold tabular-nums mt-0.5">
                    {displayStats.s6}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('logout')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGoSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: 'var(--seed-accent)' }}
            >
              <LogIn className="w-4 h-4" />
              <span>{t('signIn')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
