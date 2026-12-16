'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

import { getErrorMessage, isApiError } from '@/lib/api/errors';

import { homeAfterLogin } from '../../lib/after-login';
import { getAuthSession } from '../../services/auth-service';
import { completeTwoFactorLogin } from '../../services/security-service';
import { isFlowPending } from '../../types/auth-type';
import { navigateTo } from '../authHelpers';

type Mode = 'totp' | 'backup';

/**
 * Étape « double authentification » de la connexion (mot de passe, compte enregistré ou
 * Google / GitHub) : code de l'application ou code de secours à usage unique.
 */
export function TwoFactorChallenge() {
  const [mode, setMode] = useState<Mode>('totp');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [verified, setVerified] = useState(false);

  // Déjà connecté (page rouverte après coup) : rien à vérifier ici.
  useEffect(() => {
    getAuthSession().then((session) => {
      if (session?.meta?.is_authenticated) navigateTo('/home');
    }, () => undefined);
  }, []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setCode('');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = code.replace(/\s+/g, '');
    if (mode === 'totp' && !/^\d{6}$/.test(cleaned)) {
      setError('Saisissez les 6 chiffres affichés par votre application.');
      return;
    }
    if (mode === 'backup' && cleaned.length < 6) {
      setError('Saisissez un de vos codes de secours.');
      return;
    }
    setPending(true);
    try {
      await completeTwoFactorLogin(cleaned);
      setVerified(true);
      const next = new URLSearchParams(window.location.search).get('next');
      navigateTo(await homeAfterLogin(next));
    } catch (err) {
      setPending(false);
      if (isApiError(err) && (err.status === 409 || (err.status === 401 && !isFlowPending(err.data as never, 'mfa_authenticate')))) {
        setError('La connexion a expiré. Reprenez depuis la page de connexion.');
        return;
      }
      setError(isApiError(err) && err.status === 400
        ? (mode === 'totp' ? 'Code incorrect ou expiré. Vérifiez l’heure de votre téléphone et réessayez.' : 'Ce code de secours n’est pas valide ou a déjà servi.')
        : getErrorMessage(err));
      setCode('');
    }
  };

  const tab = (on: boolean) =>
    `flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${on ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <ShieldCheck className="h-6 w-6" aria-hidden="true" />
      </div>

      <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">Vérification en deux étapes</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        {mode === 'totp'
          ? "Saisissez le code à 6 chiffres affiché par votre application d'authentification."
          : "Saisissez l'un de vos codes de secours. Chacun ne sert qu'une fois."}
      </p>

      <div className="mt-5 flex items-center gap-1 rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Type de code">
        <button type="button" role="tab" aria-selected={mode === 'totp'} onClick={() => switchMode('totp')} className={tab(mode === 'totp')}>
          Application d&apos;authentification
        </button>
        <button type="button" role="tab" aria-selected={mode === 'backup'} onClick={() => switchMode('backup')} className={tab(mode === 'backup')}>
          Code de secours
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {verified && (
        <div role="status" className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Identité confirmée. Ouverture de votre espace…</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="twofa-code" className="text-xs font-semibold text-slate-700">
            {mode === 'totp' ? 'Code à 6 chiffres' : 'Code de secours'}
          </label>
          <div className="relative mt-1.5">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              id="twofa-code"
              type="text"
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={mode === 'totp' ? '000000' : 'abcd1234'}
              inputMode={mode === 'totp' ? 'numeric' : 'text'}
              autoComplete="one-time-code"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={mode === 'totp' ? 7 : 20}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 font-mono text-base tracking-widest text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button type="submit" disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60">
          <span>{pending ? 'Vérification…' : 'Vérifier et continuer'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        Plus d&apos;accès à votre application ni à vos codes de secours ? Écrivez au support depuis l&apos;adresse e-mail de votre compte.
      </p>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Revenir à la connexion</span>
        </Link>
      </div>
    </div>
  );
}
