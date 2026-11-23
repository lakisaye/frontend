'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { navigateTo } from '@/components/auth/authHelpers';

/**
 * Page Double Authentification (/verify-2fa) — Code TOTP ou code de secours.
 */
export default function Verify2faPage() {
  const [mode, setMode] = useState<'totp' | 'backup'>('totp');
  const [code, setCode] = useState('');
  const [trustDevice, setTrustDevice] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleaned = code.trim();

    if (mode === 'totp' && !/^\d{6}$/.test(cleaned)) {
      setError('Veuillez saisir un code TOTP à 6 chiffres (ex: 654321).');
      return;
    }
    if (mode === 'backup' && cleaned.length < 8) {
      setError('Veuillez saisir un code de secours valide (ex: SANG-9284).');
      return;
    }

    setVerified(true);
    setTimeout(() => navigateTo('/home'), 650);
  };

  return (
    <AuthShell
      activePath="/verify-2fa"
      asideTitle="Votre sécurité passe avant tout."
      asideSubtitle="Un code de vérification rapide pour vous assurer que personne d'autre ne puisse accéder à votre compte."
    >
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-7">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
          Vérification en deux étapes
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {mode === 'totp'
            ? "Saisissez le code à 6 chiffres généré par votre application d'authentification."
            : 'Utilisez l’un de vos codes de récupération à usage unique.'}
        </p>

        {/* Bascule TOTP / Code de secours */}
        <div className="mt-5 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('totp');
              setCode('');
              setError(null);
            }}
            className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'totp'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Application d&apos;authentification
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('backup');
              setCode('');
              setError(null);
            }}
            className={`flex-1 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === 'backup'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Code de secours
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {verified && (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Identité confirmée. Accès à votre espace en cours...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="twofa-code"
                className="text-xs font-semibold text-slate-700"
              >
                {mode === 'totp' ? 'Code TOTP (6 chiffres)' : 'Code de secours'}
              </label>
              <button
                type="button"
                onClick={() => setCode(mode === 'totp' ? '654321' : 'SANG-9284')}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Remplir code démo
              </button>
            </div>
            <div className="relative mt-1.5">
              <KeyRound
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="twofa-code"
                type="text"
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={mode === 'totp' ? '000000' : 'SANG-XXXX'}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pr-3.5 pl-10 font-mono text-base tracking-widest text-slate-900 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={trustDevice}
              onChange={(e) => setTrustDevice(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>Ne plus me demander sur cet appareil pendant 30 jours</span>
          </label>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            <span>Vérifier et accéder à Sangisa</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <a
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Revenir à la connexion</span>
          </a>
        </div>
      </div>
    </AuthShell>
  );
}
